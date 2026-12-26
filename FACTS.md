## 專案概覽

| 事實 | 值 | 查證方式 | 查證日期 |
|---|---|---|---|
| 專案名稱 | harbormc-dashboard | package.json | 2026-12-25 |
| 框架 | Next.js 14.2.35 (App Router) | `npm run build` 輸出 | 2026-08-01 |
| 樣式方案 | Tailwind CSS 3.4.4 | tailwind.config.ts | 2026-08-01 |
| 語言 | TypeScript 5.5 | tsconfig.json | 2026-08-01 |
| 部署目標 | Vercel（免費方案）— 專案 `harbor-team/harbor-dashboard-qcr6`；正式網址 `https://harbor-dashboard-qcr6.vercel.app` | `vercel project ls` + 實測 HTTP 200 | 2026-12-25 |
| 更新環境變數 | `vercel env add NAME --value V --environment production --sensitive --force --yes` — **覆寫不需要核准，刪除才需要** | 實測 4 個變數覆寫成功 | 2026-12-25 |
| 另有一個空專案 | `harbor-dashboard`（無 production URL，僅 890 bytes 空殼）— 非正式站，勿誤用 | 實測 200 但無內容 | 2026-12-25 |
| Build 狀態 | ✅ 通過，零錯誤（17 條路由，含 /donate） | `npm run build` | 2026-12-25 |
| 部署來源 | GitHub `VideoHarbor2115/harbor-dashboard`（origin）；git push 觸發自動部署 | `git remote -v` | 2026-12-25 |

## 架構

| 事實 | 值 | 查證方式 | 查證日期 |
|---|---|---|---|
| 前端入口 | `app/page.tsx` — client component | 程式碼 | 2026-08-01 |
| API - 伺服器資料 | `app/api/server-info/route.ts` GET | 程式碼 | 2026-08-01 |
| API - 啟動通知 | `app/api/notify-bootup/route.ts` POST | 程式碼 | 2026-08-01 |
| 捐款頁 | `app/donate/page.tsx`（靜態），導覽列「Community → Donate」；捐款按鈕為 disabled 佔位，尚無付款連結 | `npm run build` 輸出 ⃝ /donate 3.56 kB | 2026-12-25 |
| 資料層 | `lib/server-status.ts` — 透過公開 mcstatus.io API 讀取伺服器狀態（不需 API key） | 程式碼 | 2026-08-01 |
| Uptime 資料來源 | `getVmReport()` 讀取 `VM_STATUS_URL`（僅 uptime），失敗時回退 '—' | 程式碼 | 2026-12-25 |
| 上線狀態資料來源（優先） | `getSwiftState()` 讀取 `STATUS_URL`＝`https://harbormc.swiftservers.org/status`，回傳 `{state,label,players}`；`state` 非 offline/stopped/stopping/starting 視為上線 | `Invoke-WebRequest` 實測 200 / application/json | 2026-12-25 |
| Player 清單正規化 | Swift `/status` 的 `players` 是**物件** `{name, uuid, headUrl}`（不是字串）；`toPlayerName()` 同時接受字串與物件並轉成使用者名稱，型別宣告為 `unknown[]` | 線上實測 API 回傳字串陣列 | 2026-12-25 |
| Ping | 顯示 '—'（固定）— SwiftServers 面板未公布延遲數值 | 實測 `/status` 無 ping 欄位 | 2026-12-25 |
| 動態渲染 | `/` 與 `/api/server-info` 皆為 `force-dynamic`（建置時不烘焙數值，請求時即時抓取，fetch revalidate 60s） | `npm run build` 輸出 ƒ | 2026-08-01 |
| 主機面板 | SwiftServers（`swiftservers.org`）；`/status` 為面板狀態端點，可用 | 實測 200 | 2026-12-25 |
| 伺服器設定 | `SERVER_HOST=harbormc.swiftservers.org`、`SERVER_PORT=25565`、`SERVER_DOMAIN=harbormc.swiftservers.org`（.env.local + Vercel 環境變數） | 使用者提供 | 2026-12-25 |
| mcstatus.io 解析 | 新主機可解析：online=true、port 25565、version Velocity 1.7.2-26.4.1 | `Invoke-WebRequest` 實測 | 2026-12-25 |
| Email 通知 | 未設定 — Resend key 回傳 401，按鈕暫時為佔位 | 實測 401 | 2026-08-01 |
| VM 狀態檔案格式 | `status.json`：`{server_uptime_seconds, uptime_human, ping_ms, checked_at}` — 範例在 `vm/status.example.json`（純 JSON，無註解） | 實測解析成功 | 2026-08-01 |
