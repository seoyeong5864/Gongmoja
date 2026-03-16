# Authentication

Spring Boot JWT authentication integration patterns with Next.js.

---

## Authentication Architecture

```
Browser → Next.js middleware.ts (check token)
              ↓
         Next.js Server Component (read token via cookies())
              ↓
         apiClient (attach token to Authorization header)
              ↓
         Spring Boot API (validate token, return data)
```

---

## Login Flow

```typescript
// app/(auth)/login/page.tsx
import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <LoginForm />
    </div>
  )
}
```

```typescript
// components/auth/login-form.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [isPending, setIsPending] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsPending(true)
    setError('')

    const formData = new FormData(e.currentTarget)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.get('email'),
          password: formData.get('password'),
        }),
      })

      if (!res.ok) {
        setError('Invalid email or password')
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch {
      setError('An error occurred during login')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Login</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input name="email" type="email" placeholder="Email" required />
          <Input name="password" type="password" placeholder="Password" required />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
```

---

## Token Management (API Route)

```typescript
// app/api/auth/login/route.ts
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json()

  const res = await fetch('http://spring-server:8080/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: res.status }
    )
  }

  const { accessToken, refreshToken } = await res.json()

  const cookieStore = await cookies()
  cookieStore.set('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60,           // 1 hour
    path: '/',
  })

  cookieStore.set('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,  // 7 days
    path: '/',
  })

  return NextResponse.json({ success: true })
}
```

---

## Middleware Route Protection

```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_ROUTES = ['/login', '/signup', '/']
const AUTH_ROUTES = ['/login', '/signup']

export function middleware(request: NextRequest) {
  const token = request.cookies.get('accessToken')?.value
  const { pathname } = request.nextUrl

  // Redirect logged-in users away from auth pages
  if (token && AUTH_ROUTES.includes(pathname)) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Allow public routes
  if (PUBLIC_ROUTES.includes(pathname)) {
    return NextResponse.next()
  }

  // Redirect to login if no token
  if (!token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

---

## Session Access in Server Components

```typescript
// lib/auth.ts
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function getSession() {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  if (!token) {
    redirect('/login')
  }

  return { token }
}

export async function getCurrentUser() {
  const { token } = await getSession()

  const res = await fetch('http://spring-server:8080/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) redirect('/login')

  return res.json()
}
```

Usage:

```typescript
// app/(main)/dashboard/page.tsx
import { getCurrentUser } from '@/lib/auth'

export default async function DashboardPage() {
  const user = await getCurrentUser()
  return <h1>Hello, {user.name}</h1>
}
```

---

## Anti-patterns

```typescript
// ❌ Storing token in localStorage
localStorage.setItem('token', accessToken)

// ✅ Store in httpOnly cookie


// ❌ Exposing token via NEXT_PUBLIC_ variable
NEXT_PUBLIC_API_TOKEN=abc123

// ✅ Server-only environment variable
API_SECRET_KEY=abc123


// ❌ Accessing token directly in Client Component
'use client'
const token = document.cookie  // Security vulnerability

// ✅ Access in Server Component or API Route
import { cookies } from 'next/headers'
const token = cookies().get('accessToken')
```
