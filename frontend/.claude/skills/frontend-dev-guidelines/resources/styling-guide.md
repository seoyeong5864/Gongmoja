# Styling Guide

Shadcn/ui + Tailwind CSS styling patterns.

---

## Core Principles

1. **Shadcn/ui components first** — Check if Shadcn has it before building custom
2. **Tailwind utility classes** — No inline `style` attributes
3. **Customize with className** — Add styles to Shadcn components via `className` prop
4. **cn() utility** — Use for conditional class combinations

---

## Using Shadcn/ui Components

```typescript
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

export function UserCard({ user }: { user: User }) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {user.name}
          <Badge variant={user.active ? 'default' : 'secondary'}>
            {user.active ? 'Active' : 'Inactive'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm text-muted-foreground">{user.email}</p>
        <Button size="sm" variant="outline">View Profile</Button>
      </CardContent>
    </Card>
  )
}
```

---

## Tailwind Patterns

### Layout

```typescript
// Flexbox
<div className="flex items-center justify-between gap-4">

// Grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

// Spacing
<div className="space-y-4">  {/* Vertical spacing */}
<div className="space-x-2">  {/* Horizontal spacing */}
```

### Responsive

```typescript
// Mobile first
<div className="w-full md:w-1/2 lg:w-1/3">
<div className="text-sm md:text-base lg:text-lg">
<div className="hidden md:block">  {/* Hidden on mobile */}
<div className="block md:hidden">  {/* Hidden on desktop */}
```

### Dark Mode

```typescript
<div className="bg-white dark:bg-slate-900">
<p className="text-gray-900 dark:text-gray-100">
```

---

## cn() Utility

Conditional class combinations:

```typescript
import { cn } from '@/lib/utils'

interface StatusProps {
  active: boolean
  className?: string
}

export function StatusIndicator({ active, className }: StatusProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-1 text-xs',
        active
          ? 'bg-green-100 text-green-800'
          : 'bg-red-100 text-red-800',
        className
      )}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  )
}
```

---

## Anti-patterns

```typescript
// ❌ Inline styles
<div style={{ marginTop: 16, padding: 8 }}>

// ✅ Tailwind
<div className="mt-4 p-2">


// ❌ CSS modules (not recommended in Shadcn projects)
import styles from './card.module.css'

// ✅ Tailwind + cn()
<div className={cn('p-4 rounded-lg', isActive && 'bg-primary')}>


// ❌ Overriding Shadcn component internals
<Button style={{ backgroundColor: 'red' }}>

// ✅ Use variant or className
<Button variant="destructive">
<Button className="bg-red-500 hover:bg-red-600">
```
