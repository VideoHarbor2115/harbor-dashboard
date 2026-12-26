'use client';

import PageShell from '@/components/PageShell';

const costs = [
  { icon: '🖥️', label: 'Server hosting', detail: 'Keeps the world running month to month.' },
  { icon: '🌍', label: 'Region & RAM', detail: 'Headroom for more players and bigger builds.' },
  { icon: '🛠️', label: 'Maintenance', detail: 'Updates, backups, and the odd plugin fix.' },
];

export default function Donate() {
  return (
    <PageShell>
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.45em] text-cyan-300">
            Support the Harbour
          </p>
          <h1 className="text-glow mt-3 text-4xl font-bold text-white md:text-5xl">
            Donations
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-300">
            HarborMC is a passion project run by volunteers. If you enjoy your time here, a
            donation helps cover the running costs and keeps the lights on at the lighthouse.
          </p>
        </div>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {costs.map((cost) => (
            <div key={cost.label} className="glass-card rounded-2xl p-6 text-center">
              <div className="text-3xl">{cost.icon}</div>
              <h2 className="mt-3 font-semibold text-white">{cost.label}</h2>
              <p className="mt-1 text-sm text-slate-400">{cost.detail}</p>
            </div>
          ))}
        </section>

        <section className="glass-card mt-6 rounded-2xl p-8 text-center">
          <h2 className="text-xl font-semibold text-white">Donation link coming soon</h2>
          <p className="mx-auto mt-3 max-w-lg text-slate-300">
            We&apos;re still setting up the donation page. In the meantime, the best way to
            support the server is to join the community and spread the word.
          </p>

          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Donations are not open yet"
            className="mt-6 inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-900/30 px-6 py-3 font-bold text-cyan-200/50"
          >
            ⚓ Donate — not available yet
          </button>

          <div className="mt-6 border-t border-cyan-400/10 pt-6">
            <p className="text-sm text-slate-400">Want to be told when it opens?</p>
            <a
              href="https://discord.gg/juNs35nM5z"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-shimmer mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-6 py-3 font-bold text-slate-950 transition hover:from-cyan-300 hover:to-sky-400 hover:shadow-lg hover:shadow-cyan-500/30"
            >
              Join the Discord
            </a>
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          Donations are entirely voluntary — nothing on the server is locked behind a payment.
        </p>
      </div>
    </PageShell>
  );
}
