# LINE Bot 功能說明

## 概述

使用 LINE Messaging API 建立聊天機器人，處理用戶訊息並回覆。

## LINE Messaging API 基礎

### 免費方案限制

| 項目 | 限制 |
|------|------|
| 月免費訊息 | 500 則（台灣） |
| Reply Message | 不計入額度 |
| Push Message | 計入額度 |
| API 速率 | 2,000 requests/秒 |

### 訊息類型

| 類型 | 說明 | 計費 |
|------|------|------|
| Reply Message | 回覆用戶訊息（30 秒內有效） | 免費 |
| Push Message | 主動推送訊息 | 計費 |

**重點**：服事提醒使用 Push Message（計費），用戶查詢使用 Reply Message（免費）

## Webhook 處理

### 請求格式

LINE Platform 會 POST 到 `/api/webhook`：

```json
{
  "destination": "xxxxxxxxxx",
  "events": [
    {
      "type": "message",
      "message": {
        "type": "text",
        "id": "xxxxx",
        "text": "創世記1:1"
      },
      "replyToken": "xxxxx",
      "source": {
        "userId": "Uxxxxx",
        "type": "user"
      },
      "timestamp": 1234567890123
    }
  ]
}
```

### Signature 驗證

```typescript
import crypto from 'crypto'

function validateSignature(body: string, signature: string, secret: string): boolean {
  const hash = crypto
    .createHmac('SHA256', secret)
    .update(body)
    .digest('base64')
  return hash === signature
}
```

### Webhook Handler

```typescript
// app/api/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { Client, WebhookEvent, validateSignature } from '@line/bot-sdk'

const client = new Client({
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN!,
  channelSecret: process.env.LINE_CHANNEL_SECRET!
})

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('x-line-signature') || ''

  // 驗證簽名
  if (!validateSignature(body, process.env.LINE_CHANNEL_SECRET!, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const { events } = JSON.parse(body)

  // 處理每個事件
  await Promise.all(events.map(handleEvent))

  return NextResponse.json({ success: true })
}

async function handleEvent(event: WebhookEvent) {
  if (event.type !== 'message' || event.message.type !== 'text') {
    return
  }

  const { text } = event.message
  const userId = event.source.userId

  // 路由到對應的處理器
  if (isBibleQuery(text)) {
    await handleBibleQuery(event.replyToken, text)
  } else if (isServiceQuery(text)) {
    await handleServiceQuery(event.replyToken, userId)
  } else if (isBindCommand(text)) {
    await handleBindCommand(event.replyToken, userId, text)
  } else if (isHelpCommand(text)) {
    await handleHelpCommand(event.replyToken)
  }
}
```

## 訊息處理器

### 訊息路由

```typescript
// lib/line/handlers/message.ts

// 判斷是否為經文查詢
export function isBibleQuery(text: string): boolean {
  // 支援的格式：
  // 創世記1:1、創1:1、創 1:1、/bible 創1:1
  const biblePattern = /^(\/bible\s+)?[一-龥a-zA-Z]+\s*\d+:\d+(-\d+)?$/
  return biblePattern.test(text.trim())
}

// 判斷是否為服事查詢
export function isServiceQuery(text: string): boolean {
  const serviceKeywords = ['我的服事', '查詢服事', '/service']
  return serviceKeywords.some(kw => text.includes(kw))
}

// 判斷是否為綁定指令
export function isBindCommand(text: string): boolean {
  return text.startsWith('/綁定') || text.startsWith('/bind')
}

// 判斷是否為幫助指令
export function isHelpCommand(text: string): boolean {
  const helpKeywords = ['/help', '幫助', '?']
  return helpKeywords.includes(text.trim())
}
```

### 經文查詢處理

```typescript
// lib/line/handlers/bible.ts
import { client } from '../client'
import { queryBible, parseBibleReference } from '../../bible/api'

export async function handleBibleQuery(replyToken: string, text: string) {
  try {
    const reference = parseBibleReference(text)
    if (!reference) {
      return client.replyMessage(replyToken, {
        type: 'text',
        text: '抱歉，無法辨識這個經文格式。\n請使用如「創世記1:1」或「創1:1」的格式。'
      })
    }

    const result = await queryBible(reference)
    if (!result) {
      return client.replyMessage(replyToken, {
        type: 'text',
        text: '找不到這段經文，請確認書卷名稱和章節是否正確。'
      })
    }

    return client.replyMessage(replyToken, {
      type: 'text',
      text: `📖 ${result.bookName} ${result.chapter}:${result.verse}（和合本）\n\n${result.text}`
    })
  } catch (error) {
    console.error('Bible query error:', error)
    return client.replyMessage(replyToken, {
      type: 'text',
      text: '查詢經文時發生錯誤，請稍後再試。'
    })
  }
}
```

### 服事查詢處理

```typescript
// lib/line/handlers/service.ts
import { client } from '../client'
import { getServiceSchedule } from '../../services/service-schedule'
import { getUserBinding } from '../../services/user-bindings'

export async function handleServiceQuery(replyToken: string, userId: string) {
  // 檢查用戶是否已綁定
  const binding = await getUserBinding(userId)
  if (!binding) {
    return client.replyMessage(replyToken, {
      type: 'text',
      text: '❌ 你還沒有綁定名字\n\n請使用 /綁定 <你的名字> 來綁定\n例如：/綁定 王小明'
    })
  }

  // 取得服事排程
  const schedule = await getServiceSchedule()
  const myServices = findUserServices(schedule, binding.name)

  if (myServices.length === 0) {
    return client.replyMessage(replyToken, {
      type: 'text',
      text: `📋 ${binding.name} 近期沒有服事排程`
    })
  }

  // 格式化服事列表
  const serviceList = myServices
    .slice(0, 5) // 只顯示最近 5 筆
    .map(s => `• ${formatDate(s.date)}（${getDayOfWeek(s.date)}）${s.type}`)
    .join('\n')

  return client.replyMessage(replyToken, {
    type: 'text',
    text: `📋 ${binding.name} 近期的服事：\n\n${serviceList}\n\n💡 提醒會在 7天、3天、1天前發送`
  })
}
```

### 用戶綁定處理

```typescript
// lib/line/handlers/binding.ts
import { client } from '../client'
import { getServiceSchedule } from '../../services/service-schedule'
import { createUserBinding, getUserBinding } from '../../services/user-bindings'

export async function handleBindCommand(replyToken: string, userId: string, text: string) {
  // 解析名字
  const match = text.match(/^\/(?:綁定|bind)\s+(.+)$/)
  if (!match) {
    return client.replyMessage(replyToken, {
      type: 'text',
      text: '請輸入要綁定的名字\n例如：/綁定 王小明'
    })
  }

  const name = match[1].trim()

  // 檢查名字是否存在於服事表
  const schedule = await getServiceSchedule()
  const nameExists = checkNameInSchedule(schedule, name)

  if (!nameExists) {
    return client.replyMessage(replyToken, {
      type: 'text',
      text: `❌ 找不到「${name}」\n\n請確認名字是否與服事表上的名字完全相同。`
    })
  }

  // 檢查是否已綁定
  const existing = await getUserBinding(userId)
  if (existing) {
    // 更新綁定
    await updateUserBinding(userId, name)
    return client.replyMessage(replyToken, {
      type: 'text',
      text: `✅ 已更新綁定！\n\n你的帳號已更新綁定為「${name}」`
    })
  }

  // 新增綁定
  await createUserBinding(userId, name)
  return client.replyMessage(replyToken, {
    type: 'text',
    text: `✅ 綁定成功！\n\n已將你的帳號綁定為「${name}」\n現在你可以使用「我的服事」查詢你的服事排程了！`
  })
}
```

### 幫助指令處理

```typescript
// lib/line/handlers/help.ts
import { client } from '../client'

export async function handleHelpCommand(replyToken: string) {
  const helpText = `📚 指令說明

📖 經文查詢
• 直接輸入經文，如：創世記1:1
• 或使用 /bible 創1:1

📋 服事相關
• 我的服事 - 查詢你的服事排程
• /綁定 <名字> - 綁定你的名字

💡 提示
• 經文支援簡寫，如「創」代表「創世記」
• 服事提醒會在 7天、3天、1天前自動發送`

  return client.replyMessage(replyToken, {
    type: 'text',
    text: helpText
  })
}
```

## LINE Client 封裝

```typescript
// lib/line/client.ts
import { Client, ClientConfig } from '@line/bot-sdk'

const config: ClientConfig = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN!,
  channelSecret: process.env.LINE_CHANNEL_SECRET!
}

export const client = new Client(config)

// Push Message 封裝（用於提醒）
export async function pushMessage(userId: string, text: string) {
  return client.pushMessage(userId, {
    type: 'text',
    text
  })
}

// Reply Message 封裝（用於回覆用戶）
export async function replyMessage(replyToken: string, text: string) {
  return client.replyMessage(replyToken, {
    type: 'text',
    text
  })
}
```

## 錯誤處理

### 常見錯誤

| 錯誤碼 | 原因 | 處理方式 |
|--------|------|----------|
| 400 | 無效的 replyToken | replyToken 過期（超過 30 秒）|
| 401 | 驗證失敗 | 檢查 Channel Secret |
| 429 | 超過速率限制 | 實作重試邏輯 |

### 錯誤處理範例

```typescript
async function safeReply(replyToken: string, text: string) {
  try {
    await client.replyMessage(replyToken, { type: 'text', text })
  } catch (error: any) {
    if (error.statusCode === 400) {
      // replyToken 過期，無法回覆
      console.warn('Reply token expired')
    } else {
      console.error('Reply failed:', error)
    }
  }
}
```

## 測試

### 本地測試

使用 ngrok 將本地服務暴露到公網：

```bash
# 啟動 Next.js dev server
npm run dev

# 另一個終端啟動 ngrok
ngrok http 3000
```

然後在 LINE Developers Console 設定 Webhook URL 為 ngrok 提供的 URL。

### 訊息模擬

```bash
# 模擬 LINE Webhook 請求
curl -X POST http://localhost:3000/api/webhook \
  -H "Content-Type: application/json" \
  -H "X-Line-Signature: xxxxx" \
  -d '{"events":[{"type":"message","message":{"type":"text","text":"創世記1:1"},"replyToken":"xxx","source":{"userId":"Uxxxx","type":"user"}}]}'
```
