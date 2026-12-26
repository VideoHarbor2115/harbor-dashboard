export type ServerSnapshot = {
  users: string;
  status: string;
  ipAddress: string;
  port: string;
  uptime: string;
  ping: string;
  domain: string;
  players: string[];
  version: string;
  motd: string;
};

const fallbackSnapshot: ServerSnapshot = {
  users: '—',
  status: 'offline',
  ipAddress: '—',
  port: '—',
  uptime: '—',
  ping: '—',
  domain: '—',
  players: [],
  version: '—',
  motd: '—',
};

type McStatusResponse = {
  online: boolean;
  host?: string;
  port?: number;
  ip_address?: string;
  players?: { 
    online?: number; 
    max?: number;
    list?: Array<{ name_clean?: string; name_raw?: string }>;
  };
  version?: { name_clean?: string; name_raw?: string };
  motd?: { clean?: string; raw?: string };
  retrieved_at?: number;
};

type VmStatusReport = {
  server_uptime_seconds?: number;
  uptime_human?: string;
  ping_ms?: number;
  checked_at?: string;
};

type SwiftStatusResponse = {
  state?: string;
  label?: string;
  // The panel has returned plain strings historically, and player objects
  // ({name, uuid, headUrl}) as of 2026-12. Accept either.
  players?: unknown[];
};

// States that mean "not open for players" — looking at the raw state is more
// accurate than the display label, which can read "Online" mid-restart.
const NOT_SERVING_STATES = new Set(['offline', 'stopped', 'stopping', 'starting']);

/** Normalises one entry of the panel's players array into a bare username. */
function toPlayerName(entry: unknown): string {
  if (typeof entry === 'string') return entry;
  if (entry && typeof entry === 'object') {
    const candidate = (entry as { name?: unknown }).name;
    if (typeof candidate === 'string') return candidate;
  }
  return '';
}

/**
 * Reads the SwiftServers status endpoint (the same JSON their own status page
 * polls). This is our source of truth for online/offline because it reflects
 * the hosting panel's view of the process, not a probe of the game port.
 *
 * Returns null when the endpoint is unset or unreachable, so the caller can
 * fall back to the Minecraft ping instead.
 */
async function getSwiftState(): Promise<{ online: boolean; players: string[] | null } | null> {
  const statusUrl = process.env.STATUS_URL;
  if (!statusUrl) return null;

  try {
    const response = await fetch(statusUrl, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      console.error('Swift status request failed', await response.text());
      return null;
    }

    const data = (await response.json()) as SwiftStatusResponse;
    if (!data || typeof data.state !== 'string') return null;

    const state = data.state.toLowerCase();
    const names = Array.isArray(data.players)
      ? data.players.map(toPlayerName).filter((name) => name.length > 0)
      : null;

    return {
      online: !NOT_SERVING_STATES.has(state),
      players: names,
    };
  } catch (error) {
    console.error('Swift status integration error', error);
    return null;
  }
}

async function getVmReport(): Promise<Partial<ServerSnapshot>> {
  const vmStatusUrl = process.env.VM_STATUS_URL;
  if (!vmStatusUrl) {
    return { uptime: '—' };
  }

  try {
    const response = await fetch(vmStatusUrl, { cache: 'no-store' });
    if (!response.ok) {
      console.error('VM status report request failed', await response.text());
      return { uptime: '—' };
    }
    const data = (await response.json()) as VmStatusReport;

    const uptime = data.uptime_human
      ? data.uptime_human
      : data.server_uptime_seconds != null
        ? `${data.server_uptime_seconds}s`
        : '—';

    return { uptime };
  } catch (error) {
    console.error('VM status report integration error', error);
    return { uptime: '—' };
  }
}

export async function getServerStatus(): Promise<ServerSnapshot> {
  const host = process.env.SERVER_HOST;
  const port = process.env.SERVER_PORT;

  if (!host || !port) {
    return fallbackSnapshot;
  }

  // Uptime (optional) and Swift's own view of the server state, fetched together.
  const [vmReport, swiftState] = await Promise.all([getVmReport(), getSwiftState()]);

  // The host panel says the process is down or transitioning — trust it and
  // skip the Minecraft ping, which can still report stale player counts.
  if (swiftState && !swiftState.online) {
    return {
      ...fallbackSnapshot,
      status: 'offline',
      ipAddress: host,
      port,
      domain: process.env.SERVER_DOMAIN || host,
      uptime: vmReport.uptime ?? '—',
    };
  }

  try {
    const response = await fetch(
      `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(`${host}:${port}`)}`,
      { cache: 'no-store' }
    );

    if (!response.ok) {
      console.error('Status API request failed', await response.text());
      return fallbackSnapshot;
    }

    const data = (await response.json()) as McStatusResponse;
    const domain = process.env.SERVER_DOMAIN || data.host || host;

    // mcstatus.io can return false positives - check if max players is 0 (server likely offline)
    const pingSaysOnline = data.online && (data.players?.max ?? 0) > 0;
    // When the panel reports a state, it wins (hybrid source).
    const isOnline = swiftState ? swiftState.online && pingSaysOnline : pingSaysOnline;

    // Extract player names
    const pingList = data.players?.list?.map(p => p.name_clean || p.name_raw || 'Unknown') ?? [];
    const playerList = (swiftState?.players ?? pingList).slice(0, 10);
    // Prefer the panel's player count; it includes the same names the panel shows.
    const playerCount = swiftState?.players ? String(swiftState.players.length) : null;
    const rawVersion = data.version?.name_clean || data.version?.name_raw || '—';
    // Don't show "OFFLINE" as version - it's just the MOTD
    const version = rawVersion === 'OFFLINE' ? '—' : rawVersion;
    // Get MOTD (message of the day)
    const motd = data.motd?.clean || data.motd?.raw || '—';

    return {
      users: isOnline
        ? (playerCount ?? (data.players?.online != null ? String(data.players.online) : '—'))
        : '—',
      status: isOnline ? 'online' : 'offline',
      ipAddress: data.ip_address || data.host || host,
      port: data.port ? String(data.port) : port,
      uptime: vmReport.uptime ?? '—',
      // SwiftServers publishes no latency figure, and we are not going to invent
      // one. Stays as the em-dash placeholder until a real source exists.
      ping: '—',
      domain,
      players: playerList,
      version,
      motd,
    };
  } catch (error) {
    console.error('Status API integration error', error);
    return {
      ...fallbackSnapshot,
      uptime: vmReport.uptime ?? '—',
    };
  }
}
