# Loading & Error States

Loading and error handling patterns in Next.js App Router.

---

## Loading Patterns (3 Types)

### 1. loading.tsx (Page Level)

App Router automatically wraps with `<Suspense>`:

```typescript
// app/(main)/dashboard/loading.tsx
import { Skeleton } from '@/components/ui/skeleton'

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-3 gap-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
      <Skeleton className="h-64" />
    </div>
  )
}
```

### 2. Suspense (Component Level)

```typescript
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { UserList } from '@/components/users/user-list'

export default async function UsersPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Users</h1>
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <UserList />
      </Suspense>
    </div>
  )
}
```

### 3. Client Component Loading (TanStack Query)

```typescript
'use client'

import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'

export function UserSearch() {
  const { data, isLoading } = useQuery({ ... })

  if (isLoading) {
    return <Skeleton className="h-40 w-full" />
  }

  return <ul>{data?.map(...)}</ul>
}
```

---

## Error Patterns

### error.tsx (Page Level)

```typescript
// app/(main)/dashboard/error.tsx
'use client'  // error.tsx must be a Client Component

import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <Alert variant="destructive" className="max-w-md">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          An error occurred while loading data.
        </AlertDescription>
      </Alert>
      <Button onClick={reset} variant="outline">
        Try Again
      </Button>
    </div>
  )
}
```

### global-error.tsx (Root Error)

```typescript
// app/global-error.tsx
'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html>
      <body className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <button onClick={reset}>Try Again</button>
        </div>
      </body>
    </html>
  )
}
```

### not-found.tsx

```typescript
// app/not-found.tsx
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <h2 className="text-2xl font-bold">Page Not Found</h2>
      <p className="text-muted-foreground">The page you requested does not exist.</p>
      <Button asChild>
        <Link href="/">Go Home</Link>
      </Button>
    </div>
  )
}
```

### API Error Mapping

```typescript
// Inside lib/api-client.ts
async function handleResponse(response: Response) {
  if (response.status === 401) {
    redirect('/login')
  }
  if (response.status === 403) {
    throw new Error('Access denied')
  }
  if (response.status === 404) {
    notFound()
  }
  if (!response.ok) {
    throw new Error('A server error occurred')
  }
  return response.json()
}
```

---

## Anti-patterns

```typescript
// ❌ Early return loading (causes layout shift)
export default function Page() {
  if (isLoading) return <div>Loading...</div>
  return <div>Content</div>
}

// ✅ Use loading.tsx or Suspense


// ❌ Ignoring errors
try { ... } catch (e) { /* do nothing */ }

// ✅ Provide user feedback
try { ... } catch (e) {
  toast.error('Operation failed')
}


// ❌ console.log for error handling
catch (error) { console.log(error) }

// ✅ error.tsx + user notifications
```
