# Data Fetching Patterns

Data fetching patterns for Server Components and Client Components.

---

## Two Patterns

| Situation | Pattern | Location |
|-----------|---------|----------|
| Initial page data loading | `async/await` + `apiClient` | Server Component |
| Search, filter, real-time updates | TanStack Query `useQuery` | Client Component |
| Data mutations (create/update/delete) | TanStack Query `useMutation` | Client Component |

---

## Server Component Data Fetching (Default)

```typescript
// app/(main)/users/page.tsx
import { apiClient } from '@/lib/api-client'
import { UserList } from '@/components/users/user-list'
import type { User } from '@/types/user'

export default async function UsersPage() {
  const users = await apiClient.get<User[]>('/api/users')

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Users</h1>
      <UserList users={users} />
    </div>
  )
}
```

**Benefits:** Not included in bundle, fast initial load, SEO friendly

---

## Client Component Data Fetching (TanStack Query)

```typescript
// components/users/user-search.tsx
'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { apiClient } from '@/lib/api-client'
import type { User } from '@/types/user'

export function UserSearch() {
  const [searchTerm, setSearchTerm] = useState('')

  const { data: users, isLoading } = useQuery({
    queryKey: ['users', searchTerm],
    queryFn: () => apiClient.get<User[]>(`/api/users?q=${searchTerm}`),
    enabled: searchTerm.length > 0,
  })

  return (
    <div className="space-y-4">
      <Input
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search users..."
      />
      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <ul>{users?.map(user => <li key={user.id}>{user.name}</li>)}</ul>
      )}
    </div>
  )
}
```

---

## Mutation Pattern

```typescript
// hooks/use-create-post.ts
'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { CreatePostRequest, Post } from '@/types/post'

export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreatePostRequest) =>
      apiClient.post<Post>('/api/posts', data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },

    onError: (error) => {
      console.error('Failed to create post:', error)
    },
  })
}
```

Usage:

```typescript
'use client'

export function CreatePostForm() {
  const { mutate, isPending } = useCreatePost()

  const handleSubmit = (data: CreatePostRequest) => {
    mutate(data)
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* ... */}
      <Button disabled={isPending}>
        {isPending ? 'Saving...' : 'Save'}
      </Button>
    </form>
  )
}
```

---

## Infinite Scroll

```typescript
'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'

export function PostFeed() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['posts'],
    queryFn: ({ pageParam = 0 }) =>
      apiClient.get(`/api/posts?page=${pageParam}&size=20`),
    getNextPageParam: (lastPage) =>
      lastPage.hasNext ? lastPage.page + 1 : undefined,
    initialPageParam: 0,
  })

  return (
    <div>
      {data?.pages.flatMap(page => page.content).map(post => (
        <PostCard key={post.id} post={post} />
      ))}
      {hasNextPage && (
        <Button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? 'Loading...' : 'Load More'}
        </Button>
      )}
    </div>
  )
}
```

---

## Anti-patterns

```typescript
// ❌ Using TanStack Query in Server Components
export default async function Page() {
  const { data } = useQuery(...)  // Error! Can't use hooks on server
}

// ❌ Fetching all data in Client Components
'use client'
export default function Page() {
  useEffect(() => { fetch('/api/data').then(...) }, [])  // Inefficient
}

// ❌ Direct fetch calls
const res = await fetch('http://localhost:8080/api/users')  // Use apiClient

// ✅ Via apiClient
const users = await apiClient.get<User[]>('/api/users')
```
