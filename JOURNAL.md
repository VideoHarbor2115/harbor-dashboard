# JOURNAL.md

Newest entry at the top. History and reasoning — for current verified state see `FACTS.md`.

## 2026-12-25

**Session window:** ~unknown – unknown
**Branch:** `master`

### Completed
- Migrated the whole site from Falix to SwiftServers (`harbormc.swiftservers.org`).
- Rewrote the status layer to be **hybrid**: hosting panel (`STATUS_URL`) decides online/offline and player count, mcstatus.io supplies IP / port / version / MOTD.
- Ping is now hardcoded `—`.
- Added `/donate` page and navbar entry.
- De-Falix'd docs, scripts, env examples and `package.json` name.

### Key decisions / lessons
- **SwiftServers publishes no ping value.** Their `https://harbormc.swiftservers.org/status` returns only `{state, label, players}`. `state` is `running` / `starting` / `stopping` / `offline`. Do not claim a ping number exists — the user chose `—` rather than a fabricated or region-skewed TCP measurement.
- **Hybrid source, panel wins.** Their `/status` reflects the hosting process, so it catches `starting`/`stopping` which mcstatus.io cannot. mcstatus.io is still needed because `/status` has no IP, port, version or MOTD.
- `state` is checked against a blocklist (`offline`, `stopped`, `stopping`, `starting`) rather than an allowlist on `running`, so an unknown future state still counts as online — fail open, not fail closed.
- The Swift status endpoint is CORS/`same-origin`-ish in their own page but served `application/json`, and it worked fine from a Node fetch. No key needed.
- `FALIX_API_KEY` (a real-looking `flx_live_...` value) was sitting commented-out in `.env.local`. Removed — dead account, no reason to keep a live key on disk.
- Deliberately did **not** touch `handoff-template.en.md`; it's a generic template, not project content.

### Files modified
| Path | Change |
|---|---|
| `.env.local` | New host/port/domain, added `STATUS_URL`, removed Falix block + key |
| `.env.example` | New host, documented `STATUS_URL`, noted ping is gone |
| `src/lib/server-status.ts` | Added `getSwiftState()`, hybrid merge, ping hardcoded `—` |
| `src/components/ServerStatus.tsx` | Falix fallbacks → Swift (2 spots) |
| `src/app/donate/page.tsx` | New |
| `src/components/Navbar.tsx` | Added Donate link |
| `package.json` | `falix-dashboard` → `harbormc-dashboard` |
| `vm/README.md`, `vm/vm-reporter.sh` | Dropped Falix wording; script is uptime-only now |
| `FACTS.md` | Updated project name, data sources, host; removed Falix API row |
| `JOURNAL.md` | Created (this file) |

### Pending / in progress
- **Vercel env vars BLOCKED — needs team approval.** The CLI can `env add` but `env rm` / overwrite of an existing name is refused: *"Can't remove environment variable X without approval."* The logged-in account is not a permission that allows editing env vars. `SERVER_HOST`, `SERVER_PORT`, `SERVER_DOMAIN` still hold Falix values; `VM_STATUS_URL` is still set. Either fix them in the Vercel dashboard with approval, or grant the account the permission.
- `STATUS_URL` **was** added successfully to production (`https://harbormc.swiftservers.org/status`).
- Commit `8fc1f71` created locally but **not pushed**. `origin/master` is still at `48fb25c`, so the live site is running the old build.
- Donations: button is a disabled placeholder. Needs a real payment URL before it goes live.

### Notes for next session
- `vm/vm-reporter.sh` is **optional and probably unusable** on managed Swift hosting (no shell access). Uptime will show `—` until a machine exists to run it.
- Ping removal left `ping: '—'` on the `ServerSnapshot` type; it is still rendered by `InfoRow` in `ServerStatus.tsx`. If ping is ever restored, remove the hardcode there and in `server-status.ts`.
- Tablet/lint check was **not** run — only `tsc --noEmit` and `npm run build`.
