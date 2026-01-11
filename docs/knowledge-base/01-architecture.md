# 系統架構說明

## 概述

本系統採用現代化的 Serverless 架構，使用 Next.js 作為全端框架，部署於 Vercel 平台。

## 架構圖

```
                                    ┌─────────────────┐
                                    │   GitHub Repo   │
                                    │  (Source Code)  │
                                    └────────┬────────┘
                                             │
                            ┌────────────────┼────────────────┐
                            │                │                │
                            ▼                ▼                ▼
┌───────────────┐    ┌─────────────┐   ┌──────────────────────────┐
│ GitHub Actions│    │   Vercel    │   │     LINE Developers      │
│   (Cron)      │───▶│  (Deploy)   │◀──│  (Webhook Registration)  │
└───────────────┘    └──────┬──────┘   └──────────────────────────┘
                            │
                            ▼
              ┌─────────────────────────────┐
              │      Next.js Application     │
              │  ┌─────────────────────────┐│
              │  │      App Router         ││
              │  │ ┌─────────┐ ┌─────────┐ ││
              │  │ │ /api/*  │ │ /admin/*│ ││
              │  │ │ webhook │ │  pages  │ ││
              │  │ │  cron   │ │         │ ││
              │  │ └─────────┘ └─────────┘ ││
              │  └─────────────────────────┘│
              │  ┌─────────────────────────┐│
              │  │         /lib            ││
              │  │ line/ bible/ services/  ││
              │  └─────────────────────────┘│
              └──────────────┬──────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
        ▼                    ▼                    ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Supabase   │    │  服事表 API   │    │  信望愛站     │
│  PostgreSQL  │    │   (外部)      │    │ Bible API   │
│              │    │              │    │              │
│ - 用戶綁定    │    │ - 服事排程    │    │ - 經文查詢    │
│ - 設定       │    │              │    │              │
│ - 紀錄       │    │              │    │              │
└──────────────┘    └──────────────┘    └──────────────┘
```

## 核心元件

### 1. Next.js App Router

採用 Next.js 14+ 的 App Router 架構：

```
app/
├── api/                    # API Routes (Server)
│   ├── auth/[...nextauth]/ # NextAuth 認證
│   ├── webhook/            # LINE Webhook
│   ├── cron/reminder/      # 提醒排程 API
│   └── admin/              # 後台 API
├── admin/                  # 後台頁面 (Server Components)
├── login/                  # 登入頁面
└── page.tsx               # 首頁
```

### 2. API Routes

| Route | 方法 | 說明 |
|-------|------|------|
| `/api/webhook` | POST | LINE Webhook，處理用戶訊息 |
| `/api/cron/reminder` | POST | 提醒排程，由 GitHub Actions 觸發 |
| `/api/auth/[...nextauth]` | * | NextAuth 認證 endpoints |
| `/api/admin/users` | GET/POST/DELETE | 用戶管理 API |
| `/api/admin/settings` | GET/PUT | 設定 API |
| `/api/admin/logs` | GET | 紀錄查詢 API |

### 3. 資料流

#### LINE 訊息處理流程
```
LINE Platform
     │
     ▼
POST /api/webhook
     │
     ├─▶ 驗證 Signature
     │
     ├─▶ 解析訊息類型
     │       │
     │       ├─▶ 經文查詢 ──▶ 信望愛站 API
     │       │
     │       ├─▶ 服事查詢 ──▶ 服事表 API + Supabase
     │       │
     │       └─▶ 用戶綁定 ──▶ Supabase
     │
     └─▶ 回覆訊息 ──▶ LINE Platform
```

#### 提醒發送流程
```
GitHub Actions (每日 08:00)
     │
     ▼
POST /api/cron/reminder
     │
     ├─▶ 驗證 CRON_SECRET
     │
     ├─▶ 取得服事表 ──▶ 服事表 API
     │
     ├─▶ 取得已綁定用戶 ──▶ Supabase
     │
     ├─▶ 比對需要提醒的服事
     │
     ├─▶ 發送提醒 ──▶ LINE Platform
     │
     └─▶ 記錄發送結果 ──▶ Supabase
```

## 目錄結構

```
line-bot/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── admin/             # 後台頁面
│   ├── login/             # 登入頁面
│   ├── layout.tsx         # 根 Layout
│   └── page.tsx           # 首頁
│
├── lib/                   # 共用邏輯
│   ├── auth/              # NextAuth 設定
│   ├── db/                # Prisma Client
│   ├── line/              # LINE SDK 封裝
│   ├── bible/             # 聖經 API 封裝
│   ├── services/          # 資料操作服務
│   └── reminder/          # 提醒邏輯
│
├── components/            # React 元件
│   ├── admin/             # 後台元件
│   └── ui/                # 共用 UI 元件
│
├── prisma/                # Prisma Schema
│   └── schema.prisma
│
├── .github/
│   └── workflows/
│       └── reminder.yml   # GitHub Actions 排程
│
└── docs/                  # 文件
    ├── SPEC.md
    └── knowledge-base/
```

## 技術決策

### 為什麼選擇 Next.js App Router？

1. **Server Components**：減少 Client Bundle，後台頁面不需要傳送大量 JS
2. **API Routes**：同一個專案處理前後端，簡化部署
3. **Vercel 整合**：一鍵部署，自動 SSL、CDN
4. **TypeScript 支援**：完整的型別推斷

### 為什麼選擇 Supabase？

1. **免費額度充足**：500MB 足夠存放設定和紀錄
2. **PostgreSQL**：標準 SQL，未來容易遷移
3. **Dashboard**：可直接在網頁查看和編輯資料
4. **即時功能**：未來可擴展即時通知

### 為什麼用 GitHub Actions 做排程？

1. **免費**：公開 Repo 無限分鐘
2. **可靠**：比 Vercel Cron（限 2 個）更彈性
3. **可視化**：在 GitHub 可以看到執行紀錄
4. **手動觸發**：可以手動 re-run

## 安全架構

### 認證層級

```
┌─────────────────────────────────────────┐
│           Public Endpoints              │
│  - POST /api/webhook (LINE Signature)   │
│  - GET  /login                          │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│         Protected Endpoints             │
│  - POST /api/cron/* (CRON_SECRET)       │
└─────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────┐
│           Admin Endpoints               │
│  - GET/POST/DELETE /api/admin/*         │
│  - GET /admin/*                         │
│  (LINE Login + Admin 白名單)             │
└─────────────────────────────────────────┘
```

### 驗證機制

| Endpoint | 驗證方式 |
|----------|----------|
| `/api/webhook` | LINE Signature (X-Line-Signature) |
| `/api/cron/*` | Bearer Token (CRON_SECRET) |
| `/api/admin/*` | NextAuth Session + Admin 白名單 |
| `/admin/*` | NextAuth Session + Admin 白名單 |
