# Knowledge Base - 知識庫索引

本目錄包含專案的完整技術文件，依照邏輯、功能、架構進行切分。

## 文件清單

| 編號 | 文件 | 說明 |
|------|------|------|
| 01 | [architecture.md](./01-architecture.md) | 系統架構說明 |
| 02 | [database.md](./02-database.md) | 資料庫設計 |
| 03 | [line-bot.md](./03-line-bot.md) | LINE Bot 功能 |
| 04 | [bible-api.md](./04-bible-api.md) | 聖經 API 整合 |
| 05 | [reminder.md](./05-reminder.md) | 提醒功能 |
| 06 | [admin-panel.md](./06-admin-panel.md) | 後台管理介面 |
| 07 | [deployment.md](./07-deployment.md) | 部署與設定指南 |

## 快速導覽

### 想了解系統架構？

→ [01-architecture.md](./01-architecture.md)
- 整體架構圖
- 技術選型說明
- 目錄結構
- 安全架構

### 想了解資料庫設計？

→ [02-database.md](./02-database.md)
- Prisma Schema
- 資料表結構
- 常用查詢範例
- 資料遷移

### 想了解 LINE Bot 如何運作？

→ [03-line-bot.md](./03-line-bot.md)
- Webhook 處理
- 訊息路由
- 各功能處理器
- 錯誤處理

### 想了解聖經查詢功能？

→ [04-bible-api.md](./04-bible-api.md)
- 信望愛站 API 說明
- 書卷代碼對照表
- 經文解析器實作
- 使用範例

### 想了解提醒功能？

→ [05-reminder.md](./05-reminder.md)
- 提醒機制
- 服事表 API 格式
- 排程邏輯
- GitHub Actions 設定

### 想了解後台介面？

→ [06-admin-panel.md](./06-admin-panel.md)
- LINE Login 認證
- 頁面功能
- API Endpoints
- UI 元件

### 想部署專案？

→ [07-deployment.md](./07-deployment.md)
- 完整部署流程
- 外部服務設定
- 環境變數說明
- 常見問題排解

## 相關文件

- [完整規格文件](../SPEC.md) - 專案完整規格

## 技術棧快速參考

| 類別 | 技術 |
|------|------|
| 框架 | Next.js 14+ (App Router) |
| 語言 | TypeScript |
| 資料庫 | PostgreSQL (Supabase) |
| ORM | Prisma |
| 部署 | Vercel |
| 認證 | NextAuth.js + LINE Login |
| 排程 | GitHub Actions |
| LINE SDK | @line/bot-sdk |

## 更新紀錄

| 日期 | 更新內容 |
|------|----------|
| 2025-01-11 | 初始版本建立 |
