# LINE Bot 服事提醒系統 - 完整規格文件

## 專案資訊

- **專案名稱**: Church Service Reminder Bot
- **版本**: 1.0.0
- **建立日期**: 2025-01-11
- **技術棧**: Next.js 14+ / TypeScript / Supabase / Prisma

---

## 1. 專案概述

### 1.1 專案目的

建立一個 LINE 機器人，用於：
1. 自動發送服事提醒給教會同工
2. 提供聖經經文查詢功能
3. 提供簡易後台管理介面

### 1.2 目標用戶

- 教會服事同工（約 10 人）
- 後台管理員（1-2 人）

### 1.3 核心功能

| 功能 | 說明 |
|------|------|
| 服事提醒 | 在服事日前 7 天、3 天、1 天自動發送提醒 |
| 經文查詢 | 輸入經文引用（如「創世記1:1」）顯示經文內容 |
| 服事查詢 | 用戶可查詢自己近期的服事排程 |
| 用戶綁定 | 將 LINE 用戶 ID 與服事表中的名字對應 |
| 後台管理 | 管理用戶綁定、提醒設定、查看發送紀錄 |

---

## 2. 系統架構

### 2.1 架構圖

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  ┌──────────┐      ┌─────────────────────┐                 │
│  │ LINE     │ ◄──► │ Next.js on Vercel   │                 │
│  │ Platform │      │ ├─ API Routes       │                 │
│  └──────────┘      │ │  (LINE Webhook)   │                 │
│                    │ ├─ 後台介面          │                 │
│                    │ └─ Cron Handler     │                 │
│                    └─────────┬───────────┘                 │
│                              │                              │
│       ┌──────────────────────┼──────────────────┐          │
│       │                      │                  │          │
│       ▼                      ▼                  ▼          │
│  ┌─────────────┐    ┌──────────────┐   ┌──────────────┐   │
│  │ 服事表 API   │    │ Supabase     │   │ 信望愛站      │   │
│  │ (現有)       │    │ PostgreSQL   │   │ Bible API    │   │
│  │             │    │ (設定/紀錄)   │   │ (經文查詢)    │   │
│  └─────────────┘    └──────────────┘   └──────────────┘   │
│                              ▲                              │
│                              │                              │
│  ┌──────────────────────────┴────────────────────────┐    │
│  │ GitHub Actions (排程觸發，每日早上 8 點)             │    │
│  └───────────────────────────────────────────────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 技術選型

| 項目 | 選擇 | 理由 |
|------|------|------|
| 框架 | Next.js 14+ (App Router) | 前後端整合、Vercel 原生支援 |
| 部署 | Vercel Free Plan | 100K 請求/月、免費 |
| 服事表來源 | 現有 API | `https://service.wlchurch.org.tw/api/google-sheet` |
| 資料庫 | Supabase Free Plan | 500MB PostgreSQL、免費、有 Dashboard |
| 排程 | GitHub Actions | 彈性高、免費、可設定每日執行 |
| 聖經 API | 信望愛站 JSON API | 免費、中文和合本完整 |
| LINE Bot | Messaging API Free Plan | 500 則/月，10 人夠用 |
| 後台認證 | LINE Login + NextAuth.js | 用 LINE 帳號登入，限定特定用戶可進入 |
| ORM | Prisma | 型別安全、與 Supabase 整合良好 |

---

## 3. 功能規格

### 3.1 LINE Bot 功能

#### 3.1.1 經文查詢

**觸發方式**：
- 直接輸入經文引用
- 使用 `/bible` 指令

**支援格式**：
```
創世記1:1
創1:1
創世記 1:1-5（範圍查詢）
/bible 創1:1
```

**回應格式**：
```
📖 創世記 1:1（和合本）

起初，神創造天地。
```

**錯誤處理**：
- 無法解析的格式：「抱歉，無法辨識這個經文格式。請使用如「創世記1:1」或「創1:1」的格式。」
- 經文不存在：「找不到這段經文，請確認書卷名稱和章節是否正確。」

#### 3.1.2 服事查詢

**觸發方式**：
- `我的服事`
- `/service`
- `查詢服事`

**回應格式**：
```
📋 你近期的服事：

• 1/14（日）敬拜主領
• 1/28（日）投影

💡 提醒會在 7天、3天、1天前發送
```

**未綁定用戶**：
```
❌ 你還沒有綁定名字

請使用 /綁定 <你的名字> 來綁定
例如：/綁定 王小明
```

#### 3.1.3 用戶綁定

**觸發方式**：
- `/綁定 <名字>`
- `/bind <名字>`

**成功回應**：
```
✅ 綁定成功！

已將你的帳號綁定為「王小明」
現在你可以使用「我的服事」查詢你的服事排程了！
```

**名字不存在**：
```
❌ 找不到「王小明」

請確認名字是否與服事表上的名字完全相同。
```

#### 3.1.4 幫助指令

**觸發方式**：
- `/help`
- `幫助`
- `?`

**回應內容**：
```
📚 指令說明

📖 經文查詢
• 直接輸入經文，如：創世記1:1
• 或使用 /bible 創1:1

📋 服事相關
• 我的服事 - 查詢你的服事排程
• /綁定 <名字> - 綁定你的名字

💡 提示
• 經文支援簡寫，如「創」代表「創世記」
• 服事提醒會在 7天、3天、1天前自動發送
```

### 3.2 自動提醒功能

#### 3.2.1 提醒時機

| 提醒類型 | 時間點 | 說明 |
|----------|--------|------|
| 前一週提醒 | 服事日前 7 天 | 讓同工有充足時間準備 |
| 前三天提醒 | 服事日前 3 天 | 中期提醒 |
| 前一天提醒 | 服事日前 1 天 | 最後確認 |

#### 3.2.2 提醒訊息格式

```
🔔 服事提醒

Hi 王小明，

你在 1/14（日）有服事：
• 敬拜主領
• 詩班

📍 還有 3 天，請提前預備！
```

#### 3.2.3 排程機制

- **執行時間**：每日 08:00 (UTC+8)
- **觸發方式**：GitHub Actions 呼叫 Vercel API endpoint
- **防重複發送**：記錄已發送的提醒，避免重複

### 3.3 後台管理介面

#### 3.3.1 首頁 Dashboard

顯示內容：
- 近期服事排程（未來 2 週）
- 已綁定用戶數
- 今日提醒發送統計
- 最近發送紀錄（5 筆）

#### 3.3.2 用戶管理頁

功能：
- 列表顯示所有已綁定用戶
- 手動新增綁定
- 編輯綁定名稱
- 解除綁定

列表欄位：
| 欄位 | 說明 |
|------|------|
| LINE 用戶 ID | 用戶的 LINE ID（部分遮蔽） |
| 綁定名稱 | 對應服事表的名字 |
| 綁定時間 | 綁定的時間 |
| 操作 | 編輯、刪除 |

#### 3.3.3 設定頁

可設定項目：
| 設定項 | 預設值 | 說明 |
|--------|--------|------|
| 提醒天數 | 7, 3, 1 | 服事前幾天發送提醒 |
| 提醒時間 | 08:00 | 每日發送提醒的時間 |
| 啟用提醒 | true | 是否啟用自動提醒 |

#### 3.3.4 紀錄查看頁

顯示所有提醒發送紀錄：
| 欄位 | 說明 |
|------|------|
| 發送時間 | 提醒發送的時間 |
| 用戶名稱 | 接收提醒的用戶 |
| 服事日期 | 對應的服事日期 |
| 服事項目 | 服事內容 |
| 提前天數 | 7天/3天/1天 |
| 狀態 | 成功/失敗 |
| 錯誤訊息 | 如果失敗，顯示錯誤原因 |

---

## 4. 外部 API 規格

### 4.1 服事表 API

**Endpoint**: `GET https://service.wlchurch.org.tw/api/google-sheet`

**回傳格式**:
```json
{
  "data": [
    {
      "date": "01/12/2025",
      "speaker": "講員名",
      "worshipLeader": "敬拜主領",
      "communion": "聖餐同工1, 聖餐同工2",
      "pianist": "鋼琴手",
      "choir1": "詩班1",
      "choir2": "詩班2",
      "guitar": "吉他手",
      "slides": "投影",
      "soundControl": "音控",
      "sundaySchool1": "主日學1",
      "sundaySchool2": "主日學2",
      "greeter": "招待",
      "prayer": "禱告",
      "meal": "備餐",
      "dishWashing": "洗碗",
      "specialDay": "特殊節日",
      "sermonScope": "講題經文"
    }
  ]
}
```

**服事欄位對照**:
| 欄位名 | 中文名稱 |
|--------|----------|
| speaker | 講員 |
| worshipLeader | 敬拜主領 |
| communion | 聖餐同工 |
| pianist | 鋼琴 |
| choir1, choir2 | 詩班 |
| guitar | 吉他 |
| slides | 投影 |
| soundControl | 音控 |
| sundaySchool1, sundaySchool2 | 主日學 |
| greeter | 招待 |
| prayer | 禱告 |
| meal | 備餐 |
| dishWashing | 洗碗 |

### 4.2 信望愛站聖經 API

**Endpoint**: `https://bible.fhl.net/json/qb.php`

**參數**:
| 參數 | 說明 | 範例 |
|------|------|------|
| chinession | 書卷代碼 | gen (創世記) |
| chession | 書卷代碼（數字） | 1 |
| sec | 章 | 1 |
| sec1 | 起始節 | 1 |
| sec2 | 結束節 | 5 |

**書卷代碼對照表**（部分）:
| 中文 | 簡寫 | 代碼 |
|------|------|------|
| 創世記 | 創 | gen |
| 出埃及記 | 出 | exo |
| 利未記 | 利 | lev |
| 民數記 | 民 | num |
| 申命記 | 申 | deu |
| 詩篇 | 詩 | psa |
| 箴言 | 箴 | pro |
| 以賽亞書 | 賽 | isa |
| 馬太福音 | 太 | mat |
| 馬可福音 | 可 | mar |
| 路加福音 | 路 | luk |
| 約翰福音 | 約 | joh |
| 使徒行傳 | 徒 | act |
| 羅馬書 | 羅 | rom |
| 啟示錄 | 啟 | rev |

---

## 5. 資料庫設計

### 5.1 資料表結構

#### user_bindings（用戶綁定）
```sql
CREATE TABLE user_bindings (
  id TEXT PRIMARY KEY,
  line_user_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP
);
```

#### settings（系統設定）
```sql
CREATE TABLE settings (
  id TEXT PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  updated_at TIMESTAMP
);
```

#### reminder_logs（提醒紀錄）
```sql
CREATE TABLE reminder_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES user_bindings(id),
  service_date TIMESTAMP NOT NULL,
  service_type TEXT NOT NULL,
  days_before INTEGER NOT NULL,
  status TEXT NOT NULL,
  error_message TEXT,
  sent_at TIMESTAMP DEFAULT NOW()
);
```

#### admins（管理員）
```sql
CREATE TABLE admins (
  id TEXT PRIMARY KEY,
  line_user_id TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 6. 環境變數

```env
# LINE Messaging API (Bot)
LINE_CHANNEL_ACCESS_TOKEN=     # LINE Bot Channel Access Token
LINE_CHANNEL_SECRET=           # LINE Bot Channel Secret

# LINE Login (後台認證)
LINE_LOGIN_CHANNEL_ID=         # LINE Login Channel ID
LINE_LOGIN_CHANNEL_SECRET=     # LINE Login Channel Secret

# Supabase Database
DATABASE_URL=                  # Supabase Connection Pooler URI
DIRECT_URL=                    # Supabase Direct Connection URI

# Cron Secret
CRON_SECRET=                   # 防止未授權觸發 Cron API

# NextAuth
NEXTAUTH_URL=                  # 部署後的網址
NEXTAUTH_SECRET=               # NextAuth 加密密鑰
```

---

## 7. 成本估算

| 項目 | 月費用 | 備註 |
|------|--------|------|
| LINE Official Account | $0 | Free Plan 500 則/月 |
| Vercel | $0 | Hobby Plan |
| Supabase | $0 | Free Plan 500MB |
| GitHub Actions | $0 | 公開 Repo 無限分鐘 |
| 信望愛站 API | $0 | 免費使用 |
| **總計** | **$0** | |

---

## 8. 安全考量

### 8.1 API 安全
- LINE Webhook 使用 Signature 驗證
- Cron API 使用 Secret Token 保護
- 後台使用 LINE Login 認證

### 8.2 資料安全
- LINE User ID 在後台顯示時部分遮蔽
- 資料庫連線使用 SSL
- 環境變數不提交至版本控制

### 8.3 權限控制
- 後台僅限 admins 表中的用戶存取
- API endpoint 區分公開/受保護

---

## 9. 未來擴展

### 9.1 可能的功能擴展
- 群組提醒（在 LINE 群組發送提醒）
- 代班功能（同工間互換服事）
- 服事統計（查看個人服事紀錄）
- 更多聖經功能（搜尋、每日經文）

### 9.2 技術升級路徑
- 若訊息量超過免費額度，可升級 LINE Light Plan
- 若資料量增加，可升級 Supabase Pro
- 可加入 Redis 快取提升效能
