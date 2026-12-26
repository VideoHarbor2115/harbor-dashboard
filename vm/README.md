# VM reporter setup (optional uptime)

## What this is
A tiny bash script that runs on a Linux machine you control via cron, writes a
JSON file with uptime, and serves it from a web root so the public dashboard can
read it without exposing secrets.

**Only needed if you have shell access to a machine alongside the server.**
Managed Minecraft hosting usually does not provide this. The dashboard works
without it — uptime just shows `—`.

> Ping is not collected here any more: the hosting panel publishes no latency
> figure, so the dashboard shows `—` for ping.

## Files
- `vm-reporter.sh` — the reporter script (run on the host)
- `status.example.json` — example of the file it produces

## On the host (once)
1. Upload `vm-reporter.sh` to `/root/`
2. Make it executable: `chmod +x /root/vm-reporter.sh`
3. Test once: `bash /root/vm-reporter.sh` → check `/var/www/html/status.json`
4. Schedule every minute: `crontab -e`, add:
   ```
   * * * * * /root/vm-reporter.sh
   ```
5. Confirm the JSON is public: open `http://<your-server>/status.json` in a browser

## Dashboard side
Set in `.env.local` (or Vercel env vars):
```
VM_STATUS_URL=https://your-server/status.json
```

Online/offline and player counts do not come from here — they come from
`STATUS_URL` (the hosting panel) and mcstatus.io. See `.env.example`.

## Optional tuning
- `PING_TARGET` env var is now unused by the dashboard.
- `STATUS_FILE` env var changes the output path.
