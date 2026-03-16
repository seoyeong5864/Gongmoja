# TypeScript Standards

TypeScript best practices for Next.js + Spring Boot projects.

---

## Core Rules

- **strict mode** enabled
- **No `any`** — use `unknown` with type guards instead
- **`import type`** — when importing types only
- **Explicit return types** — on public functions
- **Prefer interface** — over type alias (extensible)

---

## Component Props

```typescript
// ✅ Define Props with interface
interface UserCardProps {
  user: User
  onEdit?: (id: number) => void
  variant?: 'default' | 'compact'
  className?: string
}

export function UserCard({ user, onEdit, variant = 'default', className }: UserCardProps) {
  // ...
}
```

```typescript
// ✅ With children
interface PageLayoutProps {
  children: React.ReactNode
  title: string
  actions?: React.ReactNode
}
```

---

## Spring DTO Matching Types

Define types that match 1:1 with Spring Boot DTOs:

```typescript
// types/user.ts

// Spring: UserResponse DTO
export interface User {
  id: number
  email: string
  name: string
  role: UserRole
  createdAt: string        // LocalDateTime → ISO string
  updatedAt: string
  active: boolean
}

export type UserRole = 'ADMIN' | 'USER' | 'MODERATOR'

// Spring: CreateUserRequest DTO
export interface CreateUserRequest {
  email: string
  name: string
  password: string
}

// Spring: UpdateUserRequest DTO
export interface UpdateUserRequest {
  name?: string
  email?: string
}
```

```typescript
// types/api.ts

// Spring: Page<T> response
export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number       // Current page (0-based)
  size: number
  first: boolean
  last: boolean
}

// Spring: ErrorResponse
export interface ApiError {
  message: string
  status: number
  timestamp: string
  path?: string
}
```

---

## Next.js-specific Types

```typescript
// App Router page Props
interface PageProps {
  params: Promise<{ id: string }>           // Next.js 15+
  searchParams: Promise<{ q?: string }>     // Next.js 15+
}

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params
  const { q } = await searchParams
}

// Metadata
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Page Title',
  description: 'Page description',
}

// Layout Props
interface LayoutProps {
  children: React.ReactNode
}
```

---

## Type Guards

```typescript
// ✅ Type guard function
function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    'status' in error
  )
}

// Usage
try {
  await apiClient.post('/api/users', data)
} catch (error) {
  if (isApiError(error)) {
    console.error(`API Error ${error.status}: ${error.message}`)
  }
}
```

---

## Utility Types

```typescript
// Partial — make all fields optional
type UpdateUser = Partial<User>

// Pick — select specific fields
type UserSummary = Pick<User, 'id' | 'name' | 'email'>

// Omit — exclude specific fields
type CreateUser = Omit<User, 'id' | 'createdAt' | 'updatedAt'>

// Record — key-value mapping
type RolePermissions = Record<UserRole, string[]>
```

---

## import type

```typescript
// ✅ When importing types only
import type { User, CreateUserRequest } from '@/types/user'
import type { Metadata } from 'next'

// ✅ When importing both values and types
import { apiClient } from '@/lib/api-client'
import type { User } from '@/types/user'
```

---

## Anti-patterns

```typescript
// ❌ Using any
const data: any = await res.json()

// ✅ Generic or explicit type
const data = await apiClient.get<User[]>('/api/users')


// ❌ Overusing type assertions
const user = data as User  // No runtime validation

// ✅ Use type guards
if (isUser(data)) {
  // data is narrowed to User type
}


// ❌ Loose types
interface Props {
  data: object       // Too loose
  callback: Function  // Unknown signature
}

// ✅ Specific types
interface Props {
  data: User
  callback: (id: number) => void
}


// ❌ Using enum (increases bundle size)
enum Role { ADMIN, USER }

// ✅ Use union types
type Role = 'ADMIN' | 'USER'
```
