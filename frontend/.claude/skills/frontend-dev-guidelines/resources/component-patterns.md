# Component Patterns

Server/Client Component patterns and best practices in Next.js App Router.

---

## Server Component vs Client Component

### Decision Criteria

| If you need this → | Use this |
|---|---|
| Data fetching (async/await) | Server Component |
| Access sensitive info (tokens, API keys) | Server Component |
| Display only, no interaction | Server Component |
| `useState`, `useEffect` | Client Component |
| Event handlers (`onClick`, etc.) | Client Component |
| Browser APIs (`localStorage`, `window`) | Client Component |
| TanStack Query (`useQuery`) | Client Component |

---

## Server Component (Default)

```typescript
// components/dashboard/stats-card.tsx
// No 'use client' = Server Component

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface StatsCardProps {
  title: string
  value: number
  description: string
}

export function StatsCard({ title, value, description }: StatsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}
```

---

## Client Component

```typescript
// components/dashboard/search-filter.tsx
'use client'

import { useState, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

interface SearchFilterProps {
  onSearch: (query: string) => void
}

export function SearchFilter({ onSearch }: SearchFilterProps) {
  const [query, setQuery] = useState('')

  const handleSubmit = useCallback(() => {
    onSearch(query)
  }, [query, onSearch])

  return (
    <div className="flex gap-2">
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search..."
      />
      <Button onClick={handleSubmit}>Search</Button>
    </div>
  )
}
```

---

## Island Pattern (Recommended)

Extract only interactive parts as Client Components within a Server Component:

```typescript
// app/(main)/dashboard/page.tsx (Server Component)
import { apiClient } from '@/lib/api-client'
import { StatsCard } from '@/components/dashboard/stats-card'        // Server
import { SearchFilter } from '@/components/dashboard/search-filter'  // Client
import { DataChart } from '@/components/dashboard/data-chart'        // Client

export default async function DashboardPage() {
  const stats = await apiClient.get('/api/dashboard/stats')

  return (
    <div className="space-y-6">
      {/* Server Component — display only */}
      <div className="grid grid-cols-3 gap-4">
        <StatsCard title="Users" value={stats.users} description="Total users" />
        <StatsCard title="Posts" value={stats.posts} description="This month" />
        <StatsCard title="Visitors" value={stats.visitors} description="Today" />
      </div>

      {/* Client Components — interaction required */}
      <SearchFilter onSearch={(q) => {}} />
      <DataChart data={stats.chartData} />
    </div>
  )
}
```

---

## Props Patterns

```typescript
// ✅ Define Props with interface
interface UserCardProps {
  user: User
  onEdit?: (id: number) => void
  className?: string
}

export function UserCard({ user, onEdit, className }: UserCardProps) {
  // ...
}

// ✅ Children pattern
interface LayoutProps {
  children: React.ReactNode
  title: string
}

export function PageLayout({ children, title }: LayoutProps) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </div>
  )
}
```

---

## Anti-patterns

```typescript
// ❌ Making the entire page a Client Component
'use client'
export default function DashboardPage() {
  const [data, setData] = useState(null)
  useEffect(() => { fetch('/api/dashboard').then(...) }, [])
  return <div>...</div>
}

// ❌ Using hooks in Server Components
export default function Page() {
  const [state, setState] = useState('')  // Error!
}

// ❌ Unnecessary 'use client' on display-only components
'use client'
export function StaticLabel({ text }: { text: string }) {
  return <span>{text}</span>  // No interaction, should be Server Component
}
```
