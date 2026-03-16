---
name: frontend-dev-guidelines
description: Frontend development guidelines for Next.js (App Router) applications. Covers Server/Client Component patterns, Shadcn/ui + Tailwind CSS styling, App Router conventions, Spring Boot API integration, TanStack Query data fetching, authentication flows, performance optimization, and TypeScript best practices. Use when creating components, pages, integrating APIs, styling, or routing.
---

# Frontend Development Guidelines

## Purpose

Comprehensive guide for modern frontend development with Next.js (App Router) + Shadcn/ui + Tailwind CSS. The backend is a separate Spring Boot API, and Next.js serves as the frontend and BFF layer.

## When to Use This Skill

- Creating new components or pages
- Deciding Server vs Client Component boundaries
- Integrating with Spring Boot API
- Styling with Shadcn/ui + Tailwind CSS
- Configuring App Router routes
- Implementing data fetching patterns
- Implementing authentication/authorization flows
- Performance optimization
- TypeScript type definitions

---

## Quick Start

### New Page Checklist

- [ ] Create `page.tsx` in the `app/` directory
- [ ] Start as Server Component — no `'use client'`
- [ ] Fetch data in Server Component with `async/await`
- [ ] Extract interactive parts into separate Client Components
- [ ] Add `loading.tsx` for loading UI
- [ ] Add `error.tsx` for error handling
- [ ] Use `@/` alias for all imports
- [ ] Export Metadata for SEO

### New Component Checklist

- [ ] Check if Server Component is sufficient first
- [ ] `'use client'` only when using hooks, event handlers, or browser APIs
- [ ] Prefer Shadcn/ui components
- [ ] Use Tailwind CSS utility classes (no inline styles)
- [ ] TypeScript strict mode, no `any`
- [ ] `next/image` for images, `next/link` for internal links
- [ ] Define Props interface

---

## Import Alias

| Alias | Resolves To | Example |
|-------|-------------|---------|
| `@/` | Project root (or `src/`) | `import { apiClient } from '@/lib/api-client'` |

Configured in `tsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

---

## Common Imports Cheatsheet

```typescript
// Next.js
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

// React (Client Components only)
import { useState, useCallback, useMemo } from 'react'

// Shadcn/ui
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'

// TanStack Query (Client Components only)
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// API Client
import { apiClient } from '@/lib/api-client'

// Types
import type { User } from '@/types/user'
```

---

## Topic Guides

### 🏗️ App Router Conventions

**Next.js App Router file conventions:**
- `page.tsx` — Route page
- `layout.tsx` — Shared layout
- `loading.tsx` — Loading UI (automatic Suspense)
- `error.tsx` — Error boundary (`'use client'` required)
- `not-found.tsx` — 404 page
- `route.ts` — API Route (Spring proxy)

**Key principles:**
- Server Components are the default
- Minimize `'use client'` usage
- Use route groups `(groupName)/` for logical organization

**[📖 Complete Guide: resources/routing-guide.md](resources/routing-guide.md)**

---

### 🔀 Server/Client Components

**The most important decision: Server vs Client**

| Server Component (default) | Client Component (`'use client'`) |
|---|---|
| Data fetching | useState, useEffect |
| Access sensitive info (tokens, API keys) | Event handlers (onClick, etc.) |
| Display only, no interaction | Browser APIs (localStorage, window) |
| Not included in bundle | Included in bundle |

**Key principles:**
- Data fetching in Server Components, interaction in Client Components
- Keep `'use client'` as low in the tree as possible
- You can pass Server Components as children to Client Components

**[📖 Complete Guide: resources/component-patterns.md](resources/component-patterns.md)**

---

### 📊 Data Fetching

**Two patterns:**

1. **Server Component** — Direct `async/await` (default)
2. **Client Component** — TanStack Query `useQuery` (interactive cases)

```typescript
// ✅ Server Component (default)
export default async function UsersPage() {
  const users = await apiClient.get<User[]>('/api/users')
  return <UserList users={users} />
}

// ✅ Client Component (interactive, e.g. search)
'use client'
export function UserSearch() {
  const { data, isLoading } = useQuery({
    queryKey: ['users', searchTerm],
    queryFn: () => apiClient.get<User[]>(`/api/users?q=${searchTerm}`),
  })
}
```

**[📖 Complete Guide: resources/data-fetching.md](resources/data-fetching.md)**

---

### 🎨 Styling

**Shadcn/ui + Tailwind CSS:**
- Build UI on top of Shadcn components
- Custom styling with Tailwind utility classes
- No inline `style` attributes
- Use CSS variables / design tokens

```typescript
// ✅ Tailwind + Shadcn
<Card className="p-6 space-y-4">
  <CardHeader>
    <CardTitle className="text-lg font-semibold">Title</CardTitle>
  </CardHeader>
</Card>

// ❌ Inline styles
<div style={{ padding: 24, marginTop: 16 }}>
```

**[📖 Complete Guide: resources/styling-guide.md](resources/styling-guide.md)**

---

### 📁 File Organization

**Project directory structure:**

```
app/
  (auth)/           # Auth route group
  (main)/           # Main app route group
    dashboard/
    settings/
  api/              # API Routes (Spring proxy)
  layout.tsx
  page.tsx
components/
  ui/               # Shadcn components (auto-generated)
  [feature]/        # Feature-specific components
hooks/              # Shared custom hooks
lib/                # API client, utilities
types/              # Shared TypeScript types
```

**[📖 Complete Guide: resources/file-organization.md](resources/file-organization.md)**

---

### 🔐 Authentication

**Spring Boot JWT integration pattern:**
- Spring issues JWT → stored in httpOnly cookie
- `middleware.ts` protects routes
- Server Components access token via `cookies()`
- `apiClient` automatically attaches token to requests

**[📖 Complete Guide: resources/authentication.md](resources/authentication.md)**

---

### 🔌 Spring API Integration

**Centralized API client:**
- Managed in `lib/api-client.ts`
- No direct `fetch`/`axios` calls
- Error mapping: 401 → login redirect, 403 → forbidden
- Types in `types/` match Spring DTOs

**[📖 Complete Guide: resources/api-integration.md](resources/api-integration.md)**

---

### ⏳ Loading & Error States

**Next.js loading patterns:**
- Page level: `loading.tsx` (App Router built-in Suspense)
- Component level: `<Suspense fallback={<Skeleton />}>`
- Inline: Shadcn Skeleton component

**Error handling:**
- Page level: `error.tsx` (Error Boundary)
- API errors: Map by Spring response codes
- User notifications: Shadcn Toast or Sonner

**[📖 Complete Guide: resources/loading-and-error-states.md](resources/loading-and-error-states.md)**

---

### ⚡ Performance

**Next.js optimization:**
- `next/image` for image optimization
- `next/link` for prefetching
- `next/dynamic` for dynamic imports
- Minimize `'use client'` (bundle size)
- Proper caching/revalidation strategy

**[📖 Complete Guide: resources/performance.md](resources/performance.md)**

---

### 📘 TypeScript

**Standards:**
- Strict mode, no `any`
- API response types match Spring DTOs
- Define Props interfaces
- Use `import type`

**[📖 Complete Guide: resources/typescript-standards.md](resources/typescript-standards.md)**

---

## Navigation Guide

| Need to... | Read this resource |
|------------|-------------------|
| Create pages/routes | [routing-guide.md](resources/routing-guide.md) |
| Create components | [component-patterns.md](resources/component-patterns.md) |
| Fetch data | [data-fetching.md](resources/data-fetching.md) |
| Style components | [styling-guide.md](resources/styling-guide.md) |
| Organize files/folders | [file-organization.md](resources/file-organization.md) |
| Implement authentication | [authentication.md](resources/authentication.md) |
| Integrate Spring API | [api-integration.md](resources/api-integration.md) |
| Handle loading/errors | [loading-and-error-states.md](resources/loading-and-error-states.md) |
| Optimize performance | [performance.md](resources/performance.md) |
| TypeScript types | [typescript-standards.md](resources/typescript-standards.md) |

---

## Core Principles

1. **Server Components are the default**: `'use client'` only when strictly necessary
2. **loading.tsx for loading states**: No early return loading patterns
3. **Centralized API client**: No direct fetch/axios calls
4. **Shadcn/ui + Tailwind**: No inline styles
5. **`@/` alias**: Absolute paths for all imports
6. **TypeScript strict**: No `any`, match Spring DTOs
7. **next/image, next/link**: Use native optimizations
8. **error.tsx for error handling**: Place error boundaries appropriately
