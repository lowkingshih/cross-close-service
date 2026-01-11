# 部署指南

本文件說明如何將 LINE Bot 服事提醒系統部署到正式環境。

---

## 前置準備

在開始部署之前，你需要準備以下帳號：

1. **LINE Developers 帳號**
2. **Supabase 帳號**
3. **Vercel 帳號**
4. **GitHub 帳號**（用於 Actions 排程）

---

## 步驟 1: 建立 LINE Channels

### 1.1 Messaging API Channel（Bot 用）

1. 前往 [LINE Developers Console](https://developers.line.biz/)
2. 建立 Provider（如果還沒有）
3. 在 Provider 下建立 **Messaging API Channel**
4. 填寫基本資訊：
   - Channel name: 你的 Bot 名稱
   - Channel description: Bot 描述
   - Category: 選擇適合的類別
5. 建立完成後，記錄以下資訊：
   - **Channel Secret**（Basic settings 頁面）
   - **Channel Access Token**（Messaging API 頁面，點 Issue 產生）

### 1.2 LINE Login Channel（後台登入用）

1. 在同一 Provider 下建立 **LINE Login Channel**
2. 填寫基本資訊
3. 建立完成後，記錄以下資訊：
   - **Channel ID**
   - **Channel Secret**
4. 在 LINE Login 設定中：
   - 開啟 **Web app**
   - Callback URL 稍後設定（需要 Vercel 網址）

---

## 步驟 2: 建立 Supabase 專案

1. 前往 [Supabase](https://supabase.com/) 建立帳號
2. 建立新專案：
   - 選擇組織
   - 輸入專案名稱
   - 設定資料庫密碼（**請記住這個密碼**）
   - 選擇區域（建議選 Singapore 或最近的）
3. 等待專案建立完成（約 2 分鐘）
4. 在 **Settings > Database** 取得連線字串：
   - **Connection Pooler URI**（用於 `DATABASE_URL`）
   - **Direct Connection URI**（用於 `DIRECT_URL`）

連線字串格式：
```
# DATABASE_URL (Connection Pooler - Transaction mode)
postgresql://postgres.[project-ref]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true

# DIRECT_URL (Direct Connection)
postgresql://postgres.[project-ref]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
```

---

## 步驟 3: 部署到 Vercel

### 3.1 連結 GitHub Repo

1. 將專案 push 到 GitHub repository
2. 前往 [Vercel](https://vercel.com/)
3. 點擊 **Import Project**
4. 選擇你的 GitHub repository

### 3.2 設定環境變數

在 Vercel 專案設定中，新增以下環境變數：

| 變數名稱 | 說明 | 範例 |
|---------|------|------|
| `LINE_CHANNEL_ACCESS_TOKEN` | Messaging API Channel Access Token | `xxxxx` |
| `LINE_CHANNEL_SECRET` | Messaging API Channel Secret | `xxxxx` |
| `LINE_LOGIN_CHANNEL_ID` | LINE Login Channel ID | `1234567890` |
| `LINE_LOGIN_CHANNEL_SECRET` | LINE Login Channel Secret | `xxxxx` |
| `DATABASE_URL` | Supabase Connection Pooler URI | `postgresql://...?pgbouncer=true` |
| `DIRECT_URL` | Supabase Direct Connection URI | `postgresql://...` |
| `CRON_SECRET` | 自訂的隨機字串（用於保護 Cron API） | `your-random-secret-string` |
| `NEXTAUTH_URL` | Vercel 部署網址 | `https://your-app.vercel.app` |
| `NEXTAUTH_SECRET` | NextAuth 加密用隨機字串 | `openssl rand -base64 32` 產生 |

**產生 NEXTAUTH_SECRET：**
```bash
openssl rand -base64 32
```

### 3.3 部署

1. 點擊 **Deploy**
2. 等待部署完成
3. 記下你的 Vercel 網址（如 `https://your-app.vercel.app`）

---

## 步驟 4: 執行資料庫 Migration

部署完成後，需要建立資料庫表格：

```bash
# 在本機專案目錄執行
npx prisma migrate deploy
```

或者在 Vercel 專案中設定 build command：
```json
{
  "buildCommand": "prisma generate && prisma migrate deploy && next build"
}
```

---

## 步驟 5: 設定 LINE Webhook

1. 回到 [LINE Developers Console](https://developers.line.biz/)
2. 進入你的 Messaging API Channel
3. 在 **Messaging API** 頁面設定：
   - **Webhook URL**: `https://your-app.vercel.app/api/webhook`
   - 開啟 **Use webhook**
   - 關閉 **Auto-reply messages**（避免干擾）
   - 關閉 **Greeting messages**（可選）
4. 點擊 **Verify** 測試連線

---

## 步驟 6: 設定 LINE Login Callback

1. 進入你的 LINE Login Channel
2. 在 **LINE Login** 頁面設定：
   - **Callback URL**: `https://your-app.vercel.app/api/auth/callback/line`

---

## 步驟 7: 新增第一位管理員

後台需要管理員白名單才能登入。執行以下 SQL 新增管理員：

在 Supabase Dashboard 的 **SQL Editor** 執行：

```sql
INSERT INTO admins (id, line_user_id, name, created_at)
VALUES (
  gen_random_uuid(),
  '你的 LINE User ID',
  '你的名字',
  now()
);
```

**如何取得 LINE User ID：**
1. 先用 LINE 加入你的 Bot 好友
2. 傳送任意訊息給 Bot
3. 在 Vercel Logs 中可以看到 `userId`

或者暫時在 webhook route 加入 log：
```typescript
console.log('User ID:', event.source.userId);
```

---

## 步驟 8: 設定 GitHub Actions

### 8.1 建立 GitHub Secrets

在 GitHub repository 的 **Settings > Secrets and variables > Actions** 新增：

| Secret 名稱 | 值 |
|------------|-----|
| `VERCEL_API_URL` | `https://your-app.vercel.app` |
| `CRON_SECRET` | 與 Vercel 環境變數相同的值 |

### 8.2 確認 Workflow 檔案

確保 `.github/workflows/reminder.yml` 已存在且正確。

---

## 步驟 9: 初始化系統設定

在 Supabase SQL Editor 執行，建立預設設定：

```sql
INSERT INTO settings (id, key, value, updated_at)
VALUES
  (gen_random_uuid(), 'reminder_days', '7,3,1', now()),
  (gen_random_uuid(), 'reminder_time', '08:00', now()),
  (gen_random_uuid(), 'enabled', 'true', now())
ON CONFLICT (key) DO NOTHING;
```

---

## 驗證部署

### 1. 測試 LINE Bot

1. 加入 Bot 好友
2. 傳送 `/help` 測試回應
3. 傳送 `創世記1:1` 測試經文查詢

### 2. 測試後台

1. 前往 `https://your-app.vercel.app/admin`
2. 用 LINE 帳號登入
3. 確認可以看到 Dashboard

### 3. 測試提醒功能

手動觸發 GitHub Action：
1. 在 GitHub repository 的 **Actions** 頁面
2. 選擇 **Service Reminder** workflow
3. 點擊 **Run workflow**

或用 curl 測試：
```bash
curl -X POST https://your-app.vercel.app/api/cron/reminder \
  -H "Authorization: Bearer YOUR_CRON_SECRET" \
  -H "Content-Type: application/json"
```

---

## 環境變數參考

完整的 `.env.local` 範例：

```env
# LINE Messaging API (Bot)
LINE_CHANNEL_ACCESS_TOKEN=your_channel_access_token
LINE_CHANNEL_SECRET=your_channel_secret

# LINE Login (後台認證)
LINE_LOGIN_CHANNEL_ID=your_login_channel_id
LINE_LOGIN_CHANNEL_SECRET=your_login_channel_secret

# Supabase Database
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres.[ref]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres

# Cron Secret (防止未授權觸發)
CRON_SECRET=your_random_secret_string

# NextAuth
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=your_nextauth_secret
```

---

## 常見問題

### Q: LINE Webhook 驗證失敗？
A: 確認：
1. Webhook URL 正確（包含 `/api/webhook`）
2. Channel Secret 設定正確
3. 專案已成功部署

### Q: 後台登入失敗？
A: 確認：
1. LINE Login Channel 設定正確
2. Callback URL 已設定
3. 你的 LINE User ID 已加入 admins 表

### Q: 提醒沒有發送？
A: 確認：
1. GitHub Actions 已啟用
2. Secrets 已正確設定
3. 用戶已綁定名字（`/綁定 名字`）
4. 服事表中有該用戶的服事排程

### Q: 資料庫連線失敗？
A: 確認：
1. DATABASE_URL 和 DIRECT_URL 格式正確
2. 密碼中的特殊字元已 URL encode
3. Supabase 專案狀態為 Active（Free plan 7 天無活動會暫停）

---

## 維護

### 喚醒 Supabase

Supabase Free Plan 在 7 天無活動後會暫停。GitHub Actions 每日執行會自動保持活躍。

如果專案暫停：
1. 前往 Supabase Dashboard
2. 點擊 **Restore project**
3. 等待約 2 分鐘

### 更新程式碼

1. 修改程式碼
2. Push 到 GitHub
3. Vercel 會自動重新部署

### 查看 Logs

- **Vercel Logs**: Vercel Dashboard > 專案 > Deployments > Logs
- **GitHub Actions Logs**: GitHub > Actions > 選擇 run
