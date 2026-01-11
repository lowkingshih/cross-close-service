# 後台管理介面說明

## 概述

提供簡易的後台介面，讓管理員可以管理用戶綁定、調整提醒設定、查看發送紀錄。

## 認證機制

### LINE Login 整合

使用 NextAuth.js 整合 LINE Login：

1. 用戶點擊登入按鈕
2. 重導到 LINE 登入頁面
3. 授權後回調到 `/api/auth/callback/line`
4. NextAuth 建立 Session
5. 檢查用戶是否在 admins 表中
6. 若在則允許進入後台，否則顯示權限不足

### NextAuth 設定

```typescript
// lib/auth/config.ts

import { NextAuthOptions } from 'next-auth'
import LineProvider from 'next-auth/providers/line'
import { prisma } from '@/lib/db'

export const authOptions: NextAuthOptions = {
  providers: [
    LineProvider({
      clientId: process.env.LINE_LOGIN_CHANNEL_ID!,
      clientSecret: process.env.LINE_LOGIN_CHANNEL_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'line') {
        // 檢查是否為管理員
        const admin = await prisma.admin.findUnique({
          where: { lineUserId: user.id }
        })
        if (!admin) {
          return '/login?error=unauthorized'
        }
      }
      return true
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
}
```

### API Route

```typescript
// app/api/auth/[...nextauth]/route.ts

import NextAuth from 'next-auth'
import { authOptions } from '@/lib/auth/config'

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
```

## 頁面結構

### 路由

| 路徑 | 說明 |
|------|------|
| `/login` | 登入頁面 |
| `/admin` | 後台首頁 (Dashboard) |
| `/admin/users` | 用戶管理 |
| `/admin/settings` | 設定頁面 |
| `/admin/logs` | 發送紀錄 |

### Layout

```typescript
// app/admin/layout.tsx

import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import Sidebar from '@/components/admin/sidebar'

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  )
}
```

## 頁面功能

### 1. Dashboard (首頁)

顯示系統概覽資訊。

```typescript
// app/admin/page.tsx

import { prisma } from '@/lib/db'
import { getServiceSchedule } from '@/lib/services/service-schedule'

export default async function DashboardPage() {
  // 取得統計資料
  const [
    userCount,
    recentLogs,
    todaySuccess,
    todayFailed
  ] = await Promise.all([
    prisma.userBinding.count(),
    prisma.reminderLog.findMany({
      take: 5,
      orderBy: { sentAt: 'desc' },
      include: { user: true }
    }),
    prisma.reminderLog.count({
      where: {
        status: 'success',
        sentAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0))
        }
      }
    }),
    prisma.reminderLog.count({
      where: {
        status: 'failed',
        sentAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0))
        }
      }
    }),
  ])

  // 取得近期服事
  const schedule = await getServiceSchedule()
  const upcomingServices = filterUpcomingServices(schedule, 14) // 未來 14 天

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* 統計卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="已綁定用戶" value={userCount} />
        <StatCard title="今日成功" value={todaySuccess} />
        <StatCard title="今日失敗" value={todayFailed} />
      </div>

      {/* 近期服事 */}
      <section>
        <h2 className="text-lg font-semibold mb-3">近期服事</h2>
        <UpcomingServiceTable services={upcomingServices} />
      </section>

      {/* 最近發送紀錄 */}
      <section>
        <h2 className="text-lg font-semibold mb-3">最近發送紀錄</h2>
        <RecentLogsTable logs={recentLogs} />
      </section>
    </div>
  )
}
```

### 2. 用戶管理

管理 LINE 用戶與服事表名字的綁定。

```typescript
// app/admin/users/page.tsx

import { prisma } from '@/lib/db'
import UserTable from '@/components/admin/user-table'

export default async function UsersPage() {
  const users = await prisma.userBinding.findMany({
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">用戶管理</h1>
        <AddUserButton />
      </div>

      <UserTable users={users} />
    </div>
  )
}
```

**功能**：
- 列表顯示所有用戶
- 新增綁定
- 編輯綁定名稱
- 刪除綁定

### 3. 設定頁面

管理系統設定。

```typescript
// app/admin/settings/page.tsx

import { prisma } from '@/lib/db'
import SettingsForm from '@/components/admin/settings-form'

export default async function SettingsPage() {
  const settings = await prisma.setting.findMany()
  const settingsMap = Object.fromEntries(
    settings.map(s => [s.key, s.value])
  )

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">系統設定</h1>
      <SettingsForm defaultValues={settingsMap} />
    </div>
  )
}
```

**可設定項目**：
| 設定 | 預設值 | 說明 |
|------|--------|------|
| 啟用提醒 | true | 是否啟用自動提醒 |
| 提醒天數 | 7, 3, 1 | 服事前幾天發送提醒 |
| 提醒時間 | 08:00 | 發送提醒的時間 |

### 4. 發送紀錄

查看提醒發送歷史。

```typescript
// app/admin/logs/page.tsx

import { prisma } from '@/lib/db'
import LogTable from '@/components/admin/log-table'

export default async function LogsPage({
  searchParams
}: {
  searchParams: { page?: string; status?: string }
}) {
  const page = parseInt(searchParams.page || '1')
  const status = searchParams.status
  const pageSize = 20

  const where = status ? { status } : {}

  const [logs, total] = await Promise.all([
    prisma.reminderLog.findMany({
      where,
      include: { user: true },
      orderBy: { sentAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize
    }),
    prisma.reminderLog.count({ where })
  ])

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">發送紀錄</h1>

      <LogFilter currentStatus={status} />

      <LogTable logs={logs} />

      <Pagination
        currentPage={page}
        totalPages={Math.ceil(total / pageSize)}
      />
    </div>
  )
}
```

**欄位**：
| 欄位 | 說明 |
|------|------|
| 發送時間 | 提醒發送的時間 |
| 用戶名稱 | 接收提醒的用戶 |
| 服事日期 | 對應的服事日期 |
| 服事項目 | 服事內容 |
| 提前天數 | 7/3/1 天 |
| 狀態 | 成功/失敗 |
| 錯誤訊息 | 失敗時的錯誤原因 |

## API Endpoints

### 用戶管理 API

```typescript
// app/api/admin/users/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db'

// 取得所有用戶
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const users = await prisma.userBinding.findMany({
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json(users)
}

// 新增用戶
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { lineUserId, name } = await req.json()

  const user = await prisma.userBinding.create({
    data: { lineUserId, name }
  })

  return NextResponse.json(user)
}

// 刪除用戶
// app/api/admin/users/[id]/route.ts
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await prisma.userBinding.delete({
    where: { id: params.id }
  })

  return NextResponse.json({ success: true })
}
```

### 設定 API

```typescript
// app/api/admin/settings/route.ts

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db'

// 取得設定
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const settings = await prisma.setting.findMany()
  const settingsMap = Object.fromEntries(
    settings.map(s => [s.key, s.value])
  )

  return NextResponse.json(settingsMap)
}

// 更新設定
export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = await req.json()

  // 更新每個設定
  for (const [key, value] of Object.entries(data)) {
    await prisma.setting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) }
    })
  }

  return NextResponse.json({ success: true })
}
```

## UI 元件

### Sidebar

```typescript
// components/admin/sidebar.tsx

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: HomeIcon },
  { name: '用戶管理', href: '/admin/users', icon: UsersIcon },
  { name: '系統設定', href: '/admin/settings', icon: CogIcon },
  { name: '發送紀錄', href: '/admin/logs', icon: ClipboardIcon },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen p-4">
      <div className="text-xl font-bold mb-8">服事提醒系統</div>

      <nav className="space-y-2">
        {navigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`flex items-center gap-2 px-4 py-2 rounded ${
              pathname === item.href
                ? 'bg-gray-700'
                : 'hover:bg-gray-700'
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </Link>
        ))}
      </nav>

      <button
        onClick={() => signOut()}
        className="mt-8 w-full px-4 py-2 text-left hover:bg-gray-700 rounded"
      >
        登出
      </button>
    </div>
  )
}
```

### 統計卡片

```typescript
// components/admin/stat-card.tsx

interface StatCardProps {
  title: string
  value: number
  icon?: React.ReactNode
}

export default function StatCard({ title, value, icon }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        {icon && (
          <div className="text-gray-400">{icon}</div>
        )}
      </div>
    </div>
  )
}
```

## LINE Login 設定

### LINE Developers Console

1. 建立 LINE Login Channel
2. 設定 Callback URL：`https://your-domain.vercel.app/api/auth/callback/line`
3. 啟用 OpenID Connect

### 環境變數

```env
LINE_LOGIN_CHANNEL_ID=1234567890
LINE_LOGIN_CHANNEL_SECRET=xxxxxxxxxx
NEXTAUTH_SECRET=your-random-secret-32-chars
NEXTAUTH_URL=https://your-domain.vercel.app
```

### 初始管理員設定

部署後需手動在資料庫新增第一位管理員：

```sql
INSERT INTO admins (id, line_user_id, name)
VALUES (gen_random_uuid(), 'Uxxxxxxxx', '管理員名稱');
```

或使用 Supabase Dashboard 直接新增。
