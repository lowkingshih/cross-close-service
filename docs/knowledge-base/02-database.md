# 資料庫設計

## 概述

使用 Supabase 託管的 PostgreSQL 資料庫，透過 Prisma ORM 進行操作。

## 資料庫選擇

### Supabase Free Plan

| 項目 | 限制 |
|------|------|
| 資料庫容量 | 500 MB |
| 檔案儲存 | 1 GB |
| 傳輸量 | 2 GB/月 |
| 專案數 | 2 個 |
| 休眠機制 | 7 天無活動會暫停（收到請求自動喚醒） |

### 連線方式

Supabase 提供兩種連線方式：

1. **Connection Pooler (DATABASE_URL)**
   - 使用 PgBouncer
   - 適合 Serverless 環境
   - URL: `postgresql://...?pgbouncer=true`

2. **Direct Connection (DIRECT_URL)**
   - 直接連線到資料庫
   - 用於 Prisma migrate
   - URL: `postgresql://...` (無 pgbouncer 參數)

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

// 用戶綁定表
model UserBinding {
  id          String   @id @default(cuid())
  lineUserId  String   @unique @map("line_user_id")
  name        String
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  reminderLogs ReminderLog[]

  @@map("user_bindings")
}

// 系統設定表
model Setting {
  id        String   @id @default(cuid())
  key       String   @unique
  value     String
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("settings")
}

// 提醒發送紀錄表
model ReminderLog {
  id           String      @id @default(cuid())
  userId       String      @map("user_id")
  user         UserBinding @relation(fields: [userId], references: [id])
  serviceDate  DateTime    @map("service_date")
  serviceType  String      @map("service_type")
  daysBefore   Int         @map("days_before")
  status       String
  errorMessage String?     @map("error_message")
  sentAt       DateTime    @default(now()) @map("sent_at")

  @@map("reminder_logs")
}

// 管理員白名單表
model Admin {
  id         String   @id @default(cuid())
  lineUserId String   @unique @map("line_user_id")
  name       String?
  createdAt  DateTime @default(now()) @map("created_at")

  @@map("admins")
}
```

## 資料表詳細說明

### 1. user_bindings（用戶綁定）

儲存 LINE 用戶 ID 與服事表名字的對應關係。

| 欄位 | 類型 | 說明 |
|------|------|------|
| id | TEXT | 主鍵，使用 cuid() |
| line_user_id | TEXT | LINE 用戶 ID，唯一值 |
| name | TEXT | 對應服事表的名字 |
| created_at | TIMESTAMP | 建立時間 |
| updated_at | TIMESTAMP | 更新時間 |

**使用情境**：
- 用戶發送 `/綁定 王小明` 時新增
- 查詢服事時，用 line_user_id 找到對應的 name
- 發送提醒時，用 name 找到對應的 line_user_id

### 2. settings（系統設定）

儲存系統設定，使用 Key-Value 結構。

| 欄位 | 類型 | 說明 |
|------|------|------|
| id | TEXT | 主鍵 |
| key | TEXT | 設定鍵名，唯一值 |
| value | TEXT | 設定值 |
| updated_at | TIMESTAMP | 更新時間 |

**預設設定**：

| key | value | 說明 |
|-----|-------|------|
| reminder_days | 7,3,1 | 提醒天數（逗號分隔） |
| reminder_time | 08:00 | 提醒時間 |
| enabled | true | 是否啟用提醒 |

### 3. reminder_logs（提醒紀錄）

記錄每次提醒的發送結果。

| 欄位 | 類型 | 說明 |
|------|------|------|
| id | TEXT | 主鍵 |
| user_id | TEXT | 外鍵，關聯 user_bindings |
| service_date | TIMESTAMP | 服事日期 |
| service_type | TEXT | 服事項目 |
| days_before | INTEGER | 提前天數（7/3/1） |
| status | TEXT | 發送狀態（success/failed） |
| error_message | TEXT | 錯誤訊息（nullable） |
| sent_at | TIMESTAMP | 發送時間 |

**用途**：
- 追蹤提醒發送狀態
- 避免重複發送（查詢是否已發送過）
- 後台紀錄查看

### 4. admins（管理員）

管理員白名單，用於後台權限控制。

| 欄位 | 類型 | 說明 |
|------|------|------|
| id | TEXT | 主鍵 |
| line_user_id | TEXT | LINE 用戶 ID，唯一值 |
| name | TEXT | 管理員名稱（nullable） |
| created_at | TIMESTAMP | 建立時間 |

**用途**：
- LINE Login 成功後，檢查用戶是否在此表中
- 若存在才允許進入後台

## 索引設計

Prisma 會自動為 `@unique` 欄位建立索引：

- `user_bindings.line_user_id`
- `settings.key`
- `admins.line_user_id`

## 常用查詢

### 取得用戶綁定
```typescript
// 依 LINE User ID 查詢
const binding = await prisma.userBinding.findUnique({
  where: { lineUserId: 'U1234567890' }
})

// 依名字查詢
const binding = await prisma.userBinding.findFirst({
  where: { name: '王小明' }
})
```

### 取得設定值
```typescript
const setting = await prisma.setting.findUnique({
  where: { key: 'reminder_days' }
})
const days = setting?.value.split(',').map(Number) // [7, 3, 1]
```

### 新增提醒紀錄
```typescript
await prisma.reminderLog.create({
  data: {
    userId: binding.id,
    serviceDate: new Date('2025-01-14'),
    serviceType: '敬拜主領',
    daysBefore: 7,
    status: 'success'
  }
})
```

### 檢查是否已發送提醒
```typescript
const existing = await prisma.reminderLog.findFirst({
  where: {
    userId: binding.id,
    serviceDate: new Date('2025-01-14'),
    serviceType: '敬拜主領',
    daysBefore: 7,
    status: 'success'
  }
})
if (existing) {
  // 已發送過，跳過
}
```

## Prisma Client 初始化

```typescript
// lib/db/index.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
```

這種寫法可以在開發環境避免重複建立 Prisma Client。

## 資料遷移

### 初始化資料庫
```bash
# 開發環境
npx prisma migrate dev --name init

# 生產環境（不建立 migration 檔案）
npx prisma migrate deploy
```

### 新增 Seed 資料
```typescript
// prisma/seed.ts
import { prisma } from '../lib/db'

async function main() {
  // 新增預設設定
  await prisma.setting.upsert({
    where: { key: 'reminder_days' },
    update: {},
    create: { key: 'reminder_days', value: '7,3,1' }
  })

  await prisma.setting.upsert({
    where: { key: 'reminder_time' },
    update: {},
    create: { key: 'reminder_time', value: '08:00' }
  })

  await prisma.setting.upsert({
    where: { key: 'enabled' },
    update: {},
    create: { key: 'enabled', value: 'true' }
  })
}

main()
```

執行：
```bash
npx prisma db seed
```

## 注意事項

1. **Supabase 休眠**：7 天無活動會暫停，第一次請求會較慢（冷啟動約 10 秒）
2. **連線池**：Serverless 環境務必使用 Connection Pooler
3. **時區**：Prisma 預設使用 UTC，顯示時需轉換為 UTC+8
