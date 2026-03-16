# Spring API Integration

Patterns for integrating Spring Boot API with Next.js.

---

## API Client

```typescript
// lib/api-client.ts
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080'

class ApiClient {
  private async getHeaders(): Promise<HeadersInit> {
    const cookieStore = await cookies()
    const token = cookieStore.get('accessToken')?.value

    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (response.status === 401) {
      redirect('/login')
    }
    if (response.status === 403) {
      throw new Error('Access denied')
    }
    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.message || 'A server error occurred')
    }
    return response.json()
  }

  async get<T>(path: string): Promise<T> {
    const headers = await this.getHeaders()
    const response = await fetch(`${API_BASE_URL}${path}`, { headers })
    return this.handleResponse<T>(response)
  }

  async post<T>(path: string, data: unknown): Promise<T> {
    const headers = await this.getHeaders()
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    })
    return this.handleResponse<T>(response)
  }

  async put<T>(path: string, data: unknown): Promise<T> {
    const headers = await this.getHeaders()
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(data),
    })
    return this.handleResponse<T>(response)
  }

  async delete<T>(path: string): Promise<T> {
    const headers = await this.getHeaders()
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'DELETE',
      headers,
    })
    return this.handleResponse<T>(response)
  }
}

export const apiClient = new ApiClient()
```

---

## Browser API Client (for Client Components)

Server Component's `cookies()` is unavailable in Client Components, so use a separate client:

```typescript
// lib/api-client-browser.ts
const API_BASE_URL = '/api'  // Use Next.js API Routes as proxy

export const apiBrowser = {
  async get<T>(path: string): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      credentials: 'include',  // Auto-send cookies
    })
    if (!res.ok) throw new Error('Request failed')
    return res.json()
  },

  async post<T>(path: string, data: unknown): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error('Request failed')
    return res.json()
  },
}
```

---

## Type Definitions (Matching Spring DTOs)

```typescript
// types/user.ts
export interface User {
  id: number
  email: string
  name: string
  role: 'ADMIN' | 'USER'
  createdAt: string     // Spring LocalDateTime → string
  active: boolean
}

export interface CreateUserRequest {
  email: string
  name: string
  password: string
}

export interface UpdateUserRequest {
  name?: string
  email?: string
}
```

```typescript
// types/api.ts
export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  page: number
  size: number
  hasNext: boolean
}

export interface ApiError {
  message: string
  status: number
  timestamp: string
}
```

---

## Usage Examples

### In Server Components

```typescript
// app/(main)/users/page.tsx
import { apiClient } from '@/lib/api-client'
import type { User } from '@/types/user'

export default async function UsersPage() {
  const users = await apiClient.get<User[]>('/api/users')
  return <UserList users={users} />
}
```

### In Client Components (TanStack Query)

```typescript
'use client'

import { useQuery } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import type { User } from '@/types/user'

export function UserSearch() {
  const { data } = useQuery({
    queryKey: ['users'],
    queryFn: () => apiBrowser.get<User[]>('/users'),
  })
}
```

---

## Anti-patterns

```typescript
// ❌ Direct fetch in components
const res = await fetch('http://localhost:8080/api/users', {
  headers: { Authorization: `Bearer ${token}` }
})

// ✅ Use apiClient
const users = await apiClient.get<User[]>('/api/users')


// ❌ Hardcoded API paths
fetch('http://spring-server:8080/api/users')

// ✅ Use environment variables
// API_BASE_URL=http://spring-server:8080 (.env)


// ❌ any type for responses
const data: any = await res.json()

// ✅ Specify type with generics
const users = await apiClient.get<User[]>('/api/users')
```
