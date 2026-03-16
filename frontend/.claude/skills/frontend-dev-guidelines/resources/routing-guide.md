# Routing Guide

Next.js App Router routing patterns and conventions.

---

## App Router File Conventions

| File | Role | `'use client'` Required? |
|------|------|--------------------------|
| `page.tsx` | Route UI | Usually no |
| `layout.tsx` | Shared layout | Usually no |
| `loading.tsx` | Loading UI | No |
| `error.tsx` | Error boundary | **Yes** (required) |
| `not-found.tsx` | 404 page | No |
| `route.ts` | API Route | N/A |

---

## Basic Page Structure

```typescript
// app/dashboard/page.tsx (Server Component)
import { apiClient } from '@/lib/api-client'
import { DashboardContent } from '@/components/dashboard/dashboard-content'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Dashboard page',
}

export default async function DashboardPage() {
  const data = await apiClient.get('/api/dashboard')
  return <DashboardContent data={data} />
}
```

---

## Route Groups

Logically group routes without affecting the URL:

```
app/
  (auth)/              # /login, /signup (auth-related)
    login/
      page.tsx
    signup/
      page.tsx
    layout.tsx         # Auth-only layout
  (main)/              # /dashboard, /settings (main app)
    dashboard/
      page.tsx
      loading.tsx
    settings/
      page.tsx
    layout.tsx         # Main app layout (sidebar, etc.)
  layout.tsx           # Root layout
  page.tsx             # Home (/)
```

`(auth)` and `(main)` are not included in the URL.

---

## Dynamic Routes

```typescript
// app/posts/[id]/page.tsx
interface PageProps {
  params: Promise<{ id: string }>
}

export default async function PostPage({ params }: PageProps) {
  const { id } = await params  // params is async in Next.js 15+
  const post = await apiClient.get(`/api/posts/${id}`)
  return <PostDetail post={post} />
}
```

---

## Layouts

```typescript
// app/(main)/layout.tsx
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
```

**Note:** Only create layouts when there's actually shared UI. Avoid unnecessary nested layouts.

---

## API Routes (Spring Proxy)

```typescript
// app/api/users/route.ts
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  const res = await fetch('http://spring-server:8080/api/users', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await res.json()
  return NextResponse.json(data)
}
```

---

## Middleware

```typescript
// middleware.ts (project root)
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_ROUTES = ['/login', '/signup', '/']

export function middleware(request: NextRequest) {
  const token = request.cookies.get('accessToken')?.value
  const { pathname } = request.nextUrl

  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next()
  }

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

---

## Anti-patterns

```typescript
// ❌ Too much logic in page.tsx
export default async function Page() {
  const data = await fetch(...)
  const filtered = data.filter(...)
  const sorted = filtered.sort(...)
  // 200 lines of JSX...
}

// ✅ Keep page.tsx concise, extract logic to components
export default async function Page() {
  const data = await apiClient.get('/api/items')
  return <ItemList items={data} />
}
```
