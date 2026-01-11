# 服事提醒功能說明

## 概述

自動在服事日前發送提醒給已綁定的用戶，確保同工不會忘記服事。

## 提醒機制

### 提醒時間點

| 類型 | 時間點 | 目的 |
|------|--------|------|
| 前一週提醒 | 服事日前 7 天 | 給予充足準備時間 |
| 前三天提醒 | 服事日前 3 天 | 中期確認 |
| 前一天提醒 | 服事日前 1 天 | 最後提醒 |

### 執行時間

- **每日執行時間**: 08:00 (UTC+8)
- **執行方式**: GitHub Actions 觸發 Vercel API

## 服事表 API

### 端點

```
GET https://service.wlchurch.org.tw/api/google-sheet
```

### 回應格式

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
      "dishWashing": "洗碗"
    }
  ]
}
```

### 服事欄位對照

```typescript
// lib/services/service-schedule.ts

export const SERVICE_FIELD_NAMES: Record<string, string> = {
  speaker: '講員',
  worshipLeader: '敬拜主領',
  communion: '聖餐同工',
  pianist: '鋼琴',
  choir1: '詩班',
  choir2: '詩班',
  guitar: '吉他',
  slides: '投影',
  soundControl: '音控',
  sundaySchool1: '主日學',
  sundaySchool2: '主日學',
  greeter: '招待',
  prayer: '禱告',
  meal: '備餐',
  dishWashing: '洗碗'
}
```

## 提醒流程

### 流程圖

```
GitHub Actions (每日 08:00 UTC+8)
          │
          ▼
POST /api/cron/reminder
          │
          ├── 驗證 CRON_SECRET
          │
          ├── 取得設定
          │      │
          │      └── 檢查是否啟用 (enabled)
          │      └── 取得提醒天數 (reminder_days)
          │
          ├── 取得服事表
          │      │
          │      └── GET 服事表 API
          │
          ├── 取得已綁定用戶
          │      │
          │      └── SELECT FROM user_bindings
          │
          ├── 比對需要提醒的服事
          │      │
          │      └── 計算今天到各服事日的天數
          │      └── 篩選出 7天/3天/1天 前的服事
          │
          ├── 檢查是否已發送
          │      │
          │      └── SELECT FROM reminder_logs
          │
          ├── 發送提醒
          │      │
          │      └── LINE Push Message
          │
          └── 記錄發送結果
                 │
                 └── INSERT INTO reminder_logs
```

### 實作

```typescript
// lib/reminder/service.ts

import { prisma } from '@/lib/db'
import { pushMessage } from '@/lib/line/client'
import { getServiceSchedule, SERVICE_FIELD_NAMES } from '@/lib/services/service-schedule'

interface ServiceRecord {
  date: Date
  name: string
  type: string
}

export async function processReminders(): Promise<{
  success: number
  failed: number
  skipped: number
}> {
  const result = { success: 0, failed: 0, skipped: 0 }

  // 1. 檢查是否啟用
  const enabledSetting = await prisma.setting.findUnique({
    where: { key: 'enabled' }
  })
  if (enabledSetting?.value !== 'true') {
    console.log('Reminders disabled')
    return result
  }

  // 2. 取得提醒天數
  const daysSetting = await prisma.setting.findUnique({
    where: { key: 'reminder_days' }
  })
  const reminderDays = daysSetting?.value.split(',').map(Number) || [7, 3, 1]

  // 3. 取得服事表
  const schedule = await getServiceSchedule()

  // 4. 取得已綁定用戶
  const bindings = await prisma.userBinding.findMany()
  const bindingMap = new Map(bindings.map(b => [b.name, b]))

  // 5. 找出需要提醒的服事
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (const record of schedule) {
    const serviceDate = parseDate(record.date)
    const daysUntil = Math.ceil((serviceDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    // 檢查是否為提醒日
    if (!reminderDays.includes(daysUntil)) {
      continue
    }

    // 遍歷所有服事欄位
    for (const [field, displayName] of Object.entries(SERVICE_FIELD_NAMES)) {
      const names = (record[field] || '').split(',').map((n: string) => n.trim()).filter(Boolean)

      for (const name of names) {
        const binding = bindingMap.get(name)
        if (!binding) continue

        // 檢查是否已發送
        const existing = await prisma.reminderLog.findFirst({
          where: {
            userId: binding.id,
            serviceDate,
            serviceType: displayName,
            daysBefore: daysUntil,
            status: 'success'
          }
        })

        if (existing) {
          result.skipped++
          continue
        }

        // 發送提醒
        try {
          await sendReminder(binding.lineUserId, binding.name, serviceDate, displayName, daysUntil)

          await prisma.reminderLog.create({
            data: {
              userId: binding.id,
              serviceDate,
              serviceType: displayName,
              daysBefore: daysUntil,
              status: 'success'
            }
          })
          result.success++
        } catch (error: any) {
          await prisma.reminderLog.create({
            data: {
              userId: binding.id,
              serviceDate,
              serviceType: displayName,
              daysBefore: daysUntil,
              status: 'failed',
              errorMessage: error.message
            }
          })
          result.failed++
        }
      }
    }
  }

  return result
}

async function sendReminder(
  lineUserId: string,
  name: string,
  serviceDate: Date,
  serviceType: string,
  daysBefore: number
) {
  const dateStr = formatDate(serviceDate)
  const dayOfWeek = getDayOfWeek(serviceDate)

  const message = `🔔 服事提醒

Hi ${name}，

你在 ${dateStr}（${dayOfWeek}）有服事：
• ${serviceType}

📍 還有 ${daysBefore} 天，請提前預備！`

  await pushMessage(lineUserId, message)
}

function parseDate(dateStr: string): Date {
  // 格式：MM/DD/YYYY
  const [month, day, year] = dateStr.split('/').map(Number)
  return new Date(year, month - 1, day)
}

function formatDate(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}`
}

function getDayOfWeek(date: Date): string {
  const days = ['日', '一', '二', '三', '四', '五', '六']
  return days[date.getDay()]
}
```

### API Endpoint

```typescript
// app/api/cron/reminder/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { processReminders } from '@/lib/reminder/service'

export async function POST(req: NextRequest) {
  // 驗證 CRON_SECRET
  const authHeader = req.headers.get('authorization')
  const expectedToken = `Bearer ${process.env.CRON_SECRET}`

  if (authHeader !== expectedToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const result = await processReminders()

    return NextResponse.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString()
    })
  } catch (error: any) {
    console.error('Reminder processing error:', error)
    return NextResponse.json(
      { error: 'Processing failed', message: error.message },
      { status: 500 }
    )
  }
}
```

## GitHub Actions 排程

### Workflow 設定

```yaml
# .github/workflows/reminder.yml

name: Service Reminder

on:
  schedule:
    # 每天 UTC 00:00 = 台灣 08:00
    - cron: '0 0 * * *'
  workflow_dispatch: # 允許手動觸發

jobs:
  send-reminders:
    runs-on: ubuntu-latest

    steps:
      - name: Trigger Reminder API
        env:
          API_URL: ${{ secrets.VERCEL_API_URL }}
          CRON_SECRET: ${{ secrets.CRON_SECRET }}
        run: |
          response=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/api/cron/reminder" \
            -H "Authorization: Bearer $CRON_SECRET" \
            -H "Content-Type: application/json")

          http_code=$(echo "$response" | tail -n1)
          body=$(echo "$response" | sed '$d')

          echo "Response: $body"
          echo "HTTP Code: $http_code"

          if [ "$http_code" != "200" ]; then
            echo "API call failed with status $http_code"
            exit 1
          fi
```

### Secrets 設定

在 GitHub Repository Settings > Secrets and variables > Actions 中設定：

| Secret 名稱 | 說明 |
|-------------|------|
| VERCEL_API_URL | Vercel 部署的 URL（如 `https://your-app.vercel.app`） |
| CRON_SECRET | 與環境變數中的 CRON_SECRET 相同 |

## 提醒訊息格式

### 單一服事提醒

```
🔔 服事提醒

Hi 王小明，

你在 1/14（日）有服事：
• 敬拜主領

📍 還有 7 天，請提前預備！
```

### 多服事提醒（同一天）

如果同一天有多個服事，可以合併：

```
🔔 服事提醒

Hi 王小明，

你在 1/14（日）有服事：
• 敬拜主領
• 詩班

📍 還有 3 天，請提前預備！
```

### 優化：合併同日多服事

```typescript
// 優化版本：合併同一用戶同一天的多個服事
async function processRemindersOptimized() {
  // ... 前面相同

  // 收集每個用戶每天的服事
  const reminderMap = new Map<string, Map<string, string[]>>()
  // key: `${userId}-${dateStr}`, value: Map<daysBefore, services[]>

  for (const record of schedule) {
    // ... 收集邏輯
  }

  // 統一發送
  for (const [key, daysMap] of reminderMap) {
    for (const [daysBefore, services] of daysMap) {
      // 發送合併的提醒
    }
  }
}
```

## 錯誤處理

### 常見錯誤

| 錯誤 | 原因 | 處理 |
|------|------|------|
| LINE API 429 | 超過速率限制 | 實作重試邏輯，加入延遲 |
| LINE API 400 | 用戶已封鎖 Bot | 記錄錯誤，不重試 |
| 服事表 API 失敗 | 外部服務問題 | 記錄錯誤，下次重試 |

### 重試邏輯

```typescript
async function sendReminderWithRetry(
  lineUserId: string,
  message: string,
  maxRetries = 3
) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      await pushMessage(lineUserId, message)
      return true
    } catch (error: any) {
      if (error.statusCode === 429) {
        // 速率限制，等待後重試
        await sleep(1000 * (i + 1))
        continue
      }
      if (error.statusCode === 400) {
        // 用戶封鎖，不重試
        throw error
      }
      // 其他錯誤，繼續重試
    }
  }
  throw new Error('Max retries exceeded')
}
```

## 監控與日誌

### 執行紀錄

每次執行會記錄：
- 成功發送數
- 失敗數
- 跳過數（已發送過）
- 執行時間

### GitHub Actions 日誌

可在 GitHub Repository > Actions 頁面查看：
- 每次執行狀態
- 執行時間
- API 回應內容

### 資料庫紀錄

在 `reminder_logs` 表中記錄：
- 每次發送的詳細資訊
- 成功或失敗狀態
- 錯誤訊息（如有）
