# 部署與設定指南

## 部署流程概覽

```
1. 建立外部服務帳號
   ├── LINE Developers (Messaging API + LINE Login)
   ├── Supabase (Database)
   └── GitHub (排程用)

2. 部署 Next.js 應用
   └── Vercel

3. 設定環境變數

4. 初始化資料庫

5. 設定 LINE Webhook

6. 設定 GitHub Actions 排程

7. 新增第一位管理員

8. 測試驗證
```

## 1. LINE Developers 設定

### 1.1 建立 Provider

1. 前往 [LINE Developers Console](https://developers.line.biz/)
2. 點擊「Create New Provider」
3. 輸入 Provider 名稱（如：教會服事系統）

### 1.2 建立 Messaging API Channel

1. 在 Provider 下點擊「Create New Channel」
2. 選擇「Messaging API」
3. 填寫資訊：
   - Channel name: 服事提醒 Bot
   - Channel description: 教會服事提醒機器人
   - Category: 其他
   - Subcategory: 其他

4. 建立後，取得：
   - **Channel ID**（稍後使用）
   - **Channel Secret**
   - **Channel Access Token**（需點擊「Issue」產生）

5. 設定：
   - Webhook URL: 先留空（部署後再設定）
   - Use webhook: 開啟
   - Auto-reply messages: 關閉
   - Greeting messages: 關閉

### 1.3 建立 LINE Login Channel

1. 在同一 Provider 下點擊「Create New Channel」
2. 選擇「LINE Login」
3. 填寫資訊：
   - Channel name: 服事系統後台
   - Channel description: 後台管理登入

4. 建立後，取得：
   - **Channel ID**
   - **Channel Secret**

5. 設定：
   - Callback URL: `https://your-domain.vercel.app/api/auth/callback/line`
   - 啟用「OpenID Connect」

## 2. Supabase 設定

### 2.1 建立專案

1. 前往 [Supabase](https://supabase.com/)
2. 登入/註冊
3. 點擊「New Project」
4. 填寫：
   - Organization: 選擇或建立
   - Project name: church-service-reminder
   - Database Password: 設定強密碼（記下來！）
   - Region: Southeast Asia (Singapore)

5. 等待專案建立完成（約 2 分鐘）

### 2.2 取得連線字串

1. 進入專案後，點擊左側「Project Settings」
2. 點擊「Database」
3. 找到「Connection string」區塊
4. 複製兩個連線字串：

**Connection Pooler (用於 DATABASE_URL)**：
```
postgresql://postgres.[ref]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

**Direct Connection (用於 DIRECT_URL)**：
```
postgresql://postgres.[ref]:[password]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
```

注意：將 `[password]` 替換為你設定的密碼。

## 3. 部署到 Vercel

### 3.1 準備 GitHub Repository

1. 建立新的 GitHub Repository
2. 推送程式碼：

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/your-repo.git
git push -u origin main
```

### 3.2 連接 Vercel

1. 前往 [Vercel](https://vercel.com/)
2. 登入/註冊（建議用 GitHub）
3. 點擊「New Project」
4. 選擇你的 Repository
5. 設定環境變數（下一步）
6. 點擊「Deploy」

### 3.3 設定環境變數

在 Vercel Project Settings > Environment Variables 新增：

| Name | Value | 說明 |
|------|-------|------|
| LINE_CHANNEL_ACCESS_TOKEN | xxx | Messaging API Access Token |
| LINE_CHANNEL_SECRET | xxx | Messaging API Secret |
| LINE_LOGIN_CHANNEL_ID | xxx | LINE Login Channel ID |
| LINE_LOGIN_CHANNEL_SECRET | xxx | LINE Login Secret |
| DATABASE_URL | postgresql://... | Supabase Connection Pooler URL |
| DIRECT_URL | postgresql://... | Supabase Direct Connection URL |
| CRON_SECRET | xxx | 自己產生的隨機字串 |
| NEXTAUTH_SECRET | xxx | 自己產生的隨機字串 |
| NEXTAUTH_URL | https://your-app.vercel.app | 部署後的 URL |

產生隨機字串：
```bash
openssl rand -base64 32
```

## 4. 初始化資料庫

### 4.1 執行 Migration

在本地執行：

```bash
# 設定環境變數
export DATABASE_URL="postgresql://..."
export DIRECT_URL="postgresql://..."

# 執行 migration
npx prisma migrate deploy

# 產生 Prisma Client
npx prisma generate
```

或在 Vercel 重新部署後會自動執行。

### 4.2 初始化設定

在 Supabase Dashboard > SQL Editor 執行：

```sql
-- 新增預設設定
INSERT INTO settings (id, key, value) VALUES
  (gen_random_uuid(), 'reminder_days', '7,3,1'),
  (gen_random_uuid(), 'reminder_time', '08:00'),
  (gen_random_uuid(), 'enabled', 'true');
```

## 5. 設定 LINE Webhook

1. 回到 LINE Developers Console
2. 進入 Messaging API Channel
3. 設定 Webhook URL：`https://your-app.vercel.app/api/webhook`
4. 點擊「Verify」測試連線
5. 確認「Use webhook」已開啟

## 6. 設定 GitHub Actions

### 6.1 新增 Secrets

在 GitHub Repository > Settings > Secrets and variables > Actions：

| Secret 名稱 | 值 |
|-------------|------|
| VERCEL_API_URL | `https://your-app.vercel.app` |
| CRON_SECRET | 與 Vercel 環境變數相同 |

### 6.2 建立 Workflow

確認 `.github/workflows/reminder.yml` 已存在並推送到 GitHub。

### 6.3 啟用 Actions

1. 進入 Repository > Actions
2. 點擊「I understand my workflows, go ahead and enable them」

## 7. 新增第一位管理員

### 取得 LINE User ID

1. 加入你的 LINE Bot 為好友
2. 在 Bot 中發送任意訊息
3. 在 Vercel > Logs 中查看 Webhook 日誌
4. 找到 `source.userId` 值

### 新增管理員

在 Supabase Dashboard > SQL Editor 執行：

```sql
INSERT INTO admins (id, line_user_id, name)
VALUES (gen_random_uuid(), 'Uxxxxxxxxxxxxxxx', '你的名字');
```

## 8. 測試驗證

### 8.1 LINE Bot 測試

| 測試項目 | 操作 | 預期結果 |
|----------|------|----------|
| 經文查詢 | 發送「創世記1:1」 | 回覆經文內容 |
| 服事查詢（未綁定） | 發送「我的服事」 | 提示綁定 |
| 綁定 | 發送「/綁定 你的名字」 | 綁定成功 |
| 服事查詢（已綁定） | 發送「我的服事」 | 顯示服事列表 |
| 幫助 | 發送「/help」 | 顯示指令說明 |

### 8.2 後台測試

1. 訪問 `https://your-app.vercel.app/admin`
2. 應自動重導到登入頁
3. 點擊 LINE 登入
4. 授權後進入後台
5. 檢查 Dashboard、用戶管理、設定頁面

### 8.3 排程測試

1. 在 GitHub Actions 手動觸發 workflow
2. 檢查執行結果
3. 確認提醒有正確發送（如果有符合條件的服事）

## 常見問題

### Q: LINE Webhook 驗證失敗

**可能原因**：
- URL 錯誤
- Channel Secret 設定錯誤
- 應用程式尚未部署完成

**解決方式**：
1. 確認 URL 正確：`https://your-app.vercel.app/api/webhook`
2. 檢查 Vercel 環境變數
3. 查看 Vercel Logs

### Q: 後台無法登入

**可能原因**：
- LINE Login Callback URL 設定錯誤
- 用戶不在 admins 表中
- NextAuth 設定錯誤

**解決方式**：
1. 確認 Callback URL：`https://your-app.vercel.app/api/auth/callback/line`
2. 在 Supabase 檢查 admins 表
3. 檢查 NEXTAUTH_URL 和 NEXTAUTH_SECRET

### Q: 提醒沒有發送

**可能原因**：
- GitHub Actions 未執行
- CRON_SECRET 不一致
- 沒有符合條件的服事

**解決方式**：
1. 檢查 GitHub Actions 執行紀錄
2. 確認 Secrets 設定正確
3. 手動觸發測試

### Q: 資料庫連線失敗

**可能原因**：
- 連線字串錯誤
- 密碼包含特殊字元未 URL encode
- Supabase 專案暫停

**解決方式**：
1. 重新複製連線字串
2. 對密碼進行 URL encode
3. 在 Supabase Dashboard 恢復專案

## 維護注意事項

### Supabase 專案休眠

- Free Plan 專案 7 天無活動會暫停
- 第一次請求會自動喚醒（約 10 秒）
- 建議：定期訪問後台或設定 uptime 監控

### GitHub Actions 自動停用

- 60 天無 commit 會停用 scheduled workflows
- 解決：定期 commit 或手動重新啟用

### LINE 訊息額度

- Free Plan 500 則/月
- 超過額度無法發送
- 監控使用量，必要時升級
