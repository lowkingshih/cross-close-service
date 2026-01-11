# 聖經 API 整合說明

## 概述

使用信望愛站 (FHL) 提供的免費聖經 JSON API 進行經文查詢。

## 信望愛站 API

### API 資訊

- **官方文件**: https://bible.fhl.net/json/
- **費用**: 免費
- **限制**: 無明確限制，但請合理使用
- **支援譯本**: 和合本、新標點和合本、和合本2010、現代中文譯本等

### 查詢端點

**URL**: `https://bible.fhl.net/json/qb.php`

**參數**:
| 參數 | 說明 | 範例 |
|------|------|------|
| chinession | 書卷英文代碼 | gen |
| chession | 書卷數字代碼 | 1 |
| sec | 章數 | 1 |
| sec1 | 起始節（可選） | 1 |
| sec2 | 結束節（可選） | 5 |
| gb | 簡體=1，繁體=0 | 0 |

**回應格式**:
```json
{
  "status": "success",
  "record": [
    {
      "book": 1,
      "chap": 1,
      "sec": 1,
      "bible_text": "起初，　神創造天地。"
    }
  ]
}
```

### 查詢範例

```bash
# 查詢創世記 1:1
curl "https://bible.fhl.net/json/qb.php?chinession=gen&sec=1&sec1=1"

# 查詢創世記 1:1-5
curl "https://bible.fhl.net/json/qb.php?chinession=gen&sec=1&sec1=1&sec2=5"

# 查詢詩篇 23:1-6
curl "https://bible.fhl.net/json/qb.php?chinession=psa&sec=23&sec1=1&sec2=6"
```

## 書卷代碼對照表

### 舊約

| 中文 | 簡寫 | 代碼 | 數字 |
|------|------|------|------|
| 創世記 | 創 | gen | 1 |
| 出埃及記 | 出 | exo | 2 |
| 利未記 | 利 | lev | 3 |
| 民數記 | 民 | num | 4 |
| 申命記 | 申 | deu | 5 |
| 約書亞記 | 書 | jos | 6 |
| 士師記 | 士 | jdg | 7 |
| 路得記 | 得 | rut | 8 |
| 撒母耳記上 | 撒上 | 1sa | 9 |
| 撒母耳記下 | 撒下 | 2sa | 10 |
| 列王紀上 | 王上 | 1ki | 11 |
| 列王紀下 | 王下 | 2ki | 12 |
| 歷代志上 | 代上 | 1ch | 13 |
| 歷代志下 | 代下 | 2ch | 14 |
| 以斯拉記 | 拉 | ezr | 15 |
| 尼希米記 | 尼 | neh | 16 |
| 以斯帖記 | 斯 | est | 17 |
| 約伯記 | 伯 | job | 18 |
| 詩篇 | 詩 | psa | 19 |
| 箴言 | 箴 | pro | 20 |
| 傳道書 | 傳 | ecc | 21 |
| 雅歌 | 歌 | sng | 22 |
| 以賽亞書 | 賽 | isa | 23 |
| 耶利米書 | 耶 | jer | 24 |
| 耶利米哀歌 | 哀 | lam | 25 |
| 以西結書 | 結 | eze | 26 |
| 但以理書 | 但 | dan | 27 |
| 何西阿書 | 何 | hos | 28 |
| 約珥書 | 珥 | joe | 29 |
| 阿摩司書 | 摩 | amo | 30 |
| 俄巴底亞書 | 俄 | oba | 31 |
| 約拿書 | 拿 | jon | 32 |
| 彌迦書 | 彌 | mic | 33 |
| 那鴻書 | 鴻 | nah | 34 |
| 哈巴谷書 | 哈 | hab | 35 |
| 西番雅書 | 番 | zep | 36 |
| 哈該書 | 該 | hag | 37 |
| 撒迦利亞書 | 亞 | zec | 38 |
| 瑪拉基書 | 瑪 | mal | 39 |

### 新約

| 中文 | 簡寫 | 代碼 | 數字 |
|------|------|------|------|
| 馬太福音 | 太 | mat | 40 |
| 馬可福音 | 可 | mar | 41 |
| 路加福音 | 路 | luk | 42 |
| 約翰福音 | 約 | joh | 43 |
| 使徒行傳 | 徒 | act | 44 |
| 羅馬書 | 羅 | rom | 45 |
| 哥林多前書 | 林前 | 1co | 46 |
| 哥林多後書 | 林後 | 2co | 47 |
| 加拉太書 | 加 | gal | 48 |
| 以弗所書 | 弗 | eph | 49 |
| 腓立比書 | 腓 | phl | 50 |
| 歌羅西書 | 西 | col | 51 |
| 帖撒羅尼迦前書 | 帖前 | 1th | 52 |
| 帖撒羅尼迦後書 | 帖後 | 2th | 53 |
| 提摩太前書 | 提前 | 1ti | 54 |
| 提摩太後書 | 提後 | 2ti | 55 |
| 提多書 | 多 | tit | 56 |
| 腓利門書 | 門 | phm | 57 |
| 希伯來書 | 來 | heb | 58 |
| 雅各書 | 雅 | jas | 59 |
| 彼得前書 | 彼前 | 1pe | 60 |
| 彼得後書 | 彼後 | 2pe | 61 |
| 約翰一書 | 約壹 | 1jn | 62 |
| 約翰二書 | 約貳 | 2jn | 63 |
| 約翰三書 | 約參 | 3jn | 64 |
| 猶大書 | 猶 | jud | 65 |
| 啟示錄 | 啟 | rev | 66 |

## 實作

### 書卷對照表

```typescript
// lib/bible/book-mapping.ts

export interface BookMapping {
  fullName: string     // 完整名稱
  shortName: string    // 簡寫
  code: string         // API 代碼
  number: number       // 數字代碼
}

export const BIBLE_BOOKS: BookMapping[] = [
  // 舊約
  { fullName: '創世記', shortName: '創', code: 'gen', number: 1 },
  { fullName: '出埃及記', shortName: '出', code: 'exo', number: 2 },
  // ... 其他書卷

  // 新約
  { fullName: '馬太福音', shortName: '太', code: 'mat', number: 40 },
  { fullName: '馬可福音', shortName: '可', code: 'mar', number: 41 },
  // ... 其他書卷
]

// 根據輸入查找書卷
export function findBook(input: string): BookMapping | undefined {
  const normalized = input.trim()
  return BIBLE_BOOKS.find(
    book =>
      book.fullName === normalized ||
      book.shortName === normalized ||
      book.fullName.startsWith(normalized)
  )
}
```

### 經文引用解析器

```typescript
// lib/bible/parser.ts

export interface BibleReference {
  book: BookMapping
  chapter: number
  verseStart: number
  verseEnd?: number
}

// 支援格式：
// 創世記1:1
// 創1:1
// 創世記 1:1-5
// /bible 創1:1

export function parseBibleReference(input: string): BibleReference | null {
  // 移除 /bible 前綴
  let text = input.replace(/^\/bible\s+/i, '').trim()

  // 正則匹配：書卷名 + 章:節(-節)
  const pattern = /^([一-龥a-zA-Z]+)\s*(\d+):(\d+)(?:-(\d+))?$/
  const match = text.match(pattern)

  if (!match) return null

  const [, bookName, chapter, verseStart, verseEnd] = match
  const book = findBook(bookName)

  if (!book) return null

  return {
    book,
    chapter: parseInt(chapter),
    verseStart: parseInt(verseStart),
    verseEnd: verseEnd ? parseInt(verseEnd) : undefined
  }
}
```

### API 呼叫

```typescript
// lib/bible/api.ts

export interface BibleQueryResult {
  bookName: string
  chapter: number
  verse: string
  text: string
}

export async function queryBible(ref: BibleReference): Promise<BibleQueryResult | null> {
  const params = new URLSearchParams({
    chinession: ref.book.code,
    sec: ref.chapter.toString(),
    sec1: ref.verseStart.toString(),
    gb: '0' // 繁體
  })

  if (ref.verseEnd) {
    params.set('sec2', ref.verseEnd.toString())
  }

  try {
    const response = await fetch(`https://bible.fhl.net/json/qb.php?${params}`)
    const data = await response.json()

    if (data.status !== 'success' || !data.record?.length) {
      return null
    }

    // 組合經文
    const verses = data.record.map((r: any) => `${r.sec} ${r.bible_text}`).join('\n')
    const verseRange = ref.verseEnd
      ? `${ref.verseStart}-${ref.verseEnd}`
      : ref.verseStart.toString()

    return {
      bookName: ref.book.fullName,
      chapter: ref.chapter,
      verse: verseRange,
      text: verses
    }
  } catch (error) {
    console.error('Bible API error:', error)
    return null
  }
}
```

### 使用範例

```typescript
import { parseBibleReference, queryBible } from '@/lib/bible'

async function example() {
  // 解析經文引用
  const ref = parseBibleReference('創世記1:1')

  if (ref) {
    // 查詢經文
    const result = await queryBible(ref)

    if (result) {
      console.log(`${result.bookName} ${result.chapter}:${result.verse}`)
      console.log(result.text)
      // 創世記 1:1
      // 1 起初，　神創造天地。
    }
  }
}
```

## 錯誤處理

### 常見錯誤情況

| 情況 | 處理方式 |
|------|----------|
| 無法解析格式 | 回覆格式說明 |
| 書卷不存在 | 回覆「找不到這個書卷」 |
| 章節不存在 | 回覆「找不到這段經文」 |
| API 連線失敗 | 回覆「查詢時發生錯誤，請稍後再試」 |

### 錯誤訊息範例

```typescript
const ERROR_MESSAGES = {
  INVALID_FORMAT: '抱歉，無法辨識這個經文格式。\n請使用如「創世記1:1」或「創1:1」的格式。',
  BOOK_NOT_FOUND: '找不到這個書卷名稱。\n請確認書卷名稱是否正確。',
  VERSE_NOT_FOUND: '找不到這段經文。\n請確認章節是否存在。',
  API_ERROR: '查詢經文時發生錯誤，請稍後再試。'
}
```

## 快取策略

為了減少 API 呼叫，可以實作簡單的快取：

```typescript
// 使用 Map 快取（開發環境）
const cache = new Map<string, BibleQueryResult>()

export async function queryBibleCached(ref: BibleReference): Promise<BibleQueryResult | null> {
  const key = `${ref.book.code}-${ref.chapter}-${ref.verseStart}-${ref.verseEnd || ''}`

  if (cache.has(key)) {
    return cache.get(key)!
  }

  const result = await queryBible(ref)
  if (result) {
    cache.set(key, result)
  }

  return result
}
```

**注意**: Vercel Serverless 環境中，每次請求都是新的執行環境，Map 快取只在同一請求中有效。如需持久化快取，可考慮使用 Vercel KV 或 Redis。
