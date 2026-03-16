# File Organization

Next.js App Router project directory structure and file organization rules.

---

## Project Structure

```
project-root/
  app/                          # Next.js App Router
    (auth)/                     # Auth route group
      login/page.tsx
      signup/page.tsx
      layout.tsx                # Auth-only layout
    (main)/                     # Main app route group
      dashboard/
        page.tsx
        loading.tsx
        error.tsx
      users/
        page.tsx
        [id]/page.tsx           # Dynamic route
      settings/page.tsx
      layout.tsx                # Main app layout (sidebar, header)
    api/                        # API Routes (Spring proxy)
      auth/route.ts
      users/route.ts
    layout.tsx                  # Root layout
    page.tsx                    # Home
    globals.css                 # Global styles
  components/
    ui/                         # Shadcn components (generated via npx shadcn-ui add)
      button.tsx
      card.tsx
      input.tsx
    layout/                     # Layout components
      sidebar.tsx
      header.tsx
      footer.tsx
    dashboard/                  # Feature-specific components
      stats-card.tsx
      data-chart.tsx
      recent-activity.tsx
    users/                      # Feature-specific components
      user-list.tsx
      user-card.tsx
      user-form.tsx
  hooks/                        # Shared custom hooks
    use-auth.ts
    use-create-post.ts
    use-debounce.ts
  lib/                          # Utilities, clients
    api-client.ts               # Spring API client
    utils.ts                    # cn() and other utilities
  types/                        # Shared TypeScript types
    user.ts                     # Matching Spring DTOs
    post.ts
    api.ts                      # Common API types
  middleware.ts                 # Route protection
  next.config.ts
  tailwind.config.ts
  tsconfig.json
```

---

## Directory Responsibilities

| Directory | Role | Rule |
|---|---|---|
| `app/` | Routing, pages | Keep page.tsx concise, extract logic to components/ |
| `components/ui/` | Shadcn components | Minimize direct modifications, manage via npx |
| `components/[feature]/` | Feature-specific components | Components used only within that feature |
| `components/layout/` | Layout components | Sidebar, header, footer, etc. |
| `hooks/` | Custom hooks | Hooks shared by 2+ components |
| `lib/` | Utilities | API client, helper functions |
| `types/` | TypeScript types | Interfaces matching Spring DTOs |

---

## Naming Conventions

| Target | Convention | Example |
|--------|-----------|---------|
| Component files | kebab-case | `user-card.tsx` |
| Component names | PascalCase | `export function UserCard()` |
| Hook files | kebab-case + use- | `use-auth.ts` |
| Hook functions | camelCase + use | `export function useAuth()` |
| Type files | kebab-case | `user.ts` |
| Types/Interfaces | PascalCase | `interface User {}` |
| Utilities | kebab-case | `api-client.ts` |

---

## Component Placement Criteria

```
Can this component be used by other features?
  ├─ Yes → components/ui/ or components/layout/
  └─ No  → components/[feature]/

Can this hook be used by other components?
  ├─ Yes → hooks/
  └─ No  → Define inside the component file
```

---

## Anti-patterns

```
// ❌ Putting components directly in app/ directory
app/dashboard/stats-card.tsx

// ✅ Separate into components/
components/dashboard/stats-card.tsx


// ❌ All components flat in components/ root
components/
  user-card.tsx
  user-list.tsx
  post-card.tsx
  post-list.tsx
  dashboard-stats.tsx

// ✅ Group by feature
components/
  users/user-card.tsx
  users/user-list.tsx
  posts/post-card.tsx
  posts/post-list.tsx
  dashboard/stats-card.tsx
```
