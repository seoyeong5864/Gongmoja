# Performance

Next.js performance optimization patterns.

---

## Next.js Built-in Optimizations

### next/image

```typescript
import Image from 'next/image'

// ✅ Use next/image
<Image
  src="/hero.jpg"
  alt="Hero"
  width={800}
  height={400}
  priority              // Use for LCP images
  className="rounded-lg"
/>

// ✅ Fill mode (fits parent size)
<div className="relative h-64 w-full">
  <Image
    src="/banner.jpg"
    alt="Banner"
    fill
    className="object-cover"
  />
</div>

// ❌ Regular img tag
<img src="/hero.jpg" alt="Hero" />
```

### next/link

```typescript
import Link from 'next/link'

// ✅ next/link (automatic prefetching)
<Link href="/dashboard" className="text-primary hover:underline">
  Dashboard
</Link>

// ❌ Regular a tag
<a href="/dashboard">Dashboard</a>
```

### next/dynamic (Dynamic Import)

```typescript
import dynamic from 'next/dynamic'

// Dynamically load heavy components
const DataChart = dynamic(
  () => import('@/components/dashboard/data-chart'),
  {
    loading: () => <Skeleton className="h-64 w-full" />,
    ssr: false,  // Client-only rendering (chart libraries, etc.)
  }
)
```

---

## Server/Client Component Bundle Optimization

```typescript
// ❌ Entire page as Client Component → increases bundle size
'use client'
export default function DashboardPage() { ... }

// ✅ Only interactive parts as Client Component → minimal bundle
export default async function DashboardPage() {
  const data = await apiClient.get('/api/dashboard')
  return (
    <div>
      <StatsDisplay data={data} />       {/* Server — 0 bundle */}
      <InteractiveChart data={data} />   {/* Client — only this in bundle */}
    </div>
  )
}
```

---

## Data Fetching Optimization

### Parallel Fetching

```typescript
// ❌ Sequential fetching (slow)
const users = await apiClient.get('/api/users')
const posts = await apiClient.get('/api/posts')  // Starts after users completes

// ✅ Parallel fetching (fast)
const [users, posts] = await Promise.all([
  apiClient.get('/api/users'),
  apiClient.get('/api/posts'),
])
```

### Caching / Revalidation

```typescript
// Add caching options to fetch (in Server Components)
const data = await fetch('http://api/data', {
  next: { revalidate: 60 },  // Revalidate every 60 seconds
})

const data = await fetch('http://api/data', {
  cache: 'no-store',  // No caching (always fresh)
})
```

---

## React Optimization

### useMemo / useCallback

```typescript
'use client'

export function FilteredList({ items, filter }: Props) {
  // ✅ useMemo for expensive computations
  const filteredItems = useMemo(
    () => items.filter(item => item.name.includes(filter)),
    [items, filter]
  )

  // ✅ useCallback for handlers passed to children
  const handleSelect = useCallback((id: number) => {
    // ...
  }, [])

  return <List items={filteredItems} onSelect={handleSelect} />
}
```

### React.memo (Only When Needed)

```typescript
// When parent re-renders frequently but this component's props don't change
const ExpensiveRow = React.memo(function ExpensiveRow({ data }: Props) {
  return <div>{/* Complex rendering */}</div>
})
```

---

## Anti-patterns

```typescript
// ❌ React.memo on every component (over-optimization)
const SimpleLabel = React.memo(({ text }) => <span>{text}</span>)

// ❌ useCallback with no dependencies (pointless)
const handleClick = useCallback(() => {
  console.log('clicked')
}, [])  // No deps means just use a regular function

// ❌ No image optimization
<img src={largeImage} />  // Use next/image
```
