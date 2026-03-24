import { cookies } from 'next/headers'
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { getQueryClient } from '@/lib/get-query-client'
import { ipoKeys } from '@/lib/query-keys'
import { getMonthlyIpo } from '@/lib/api/ipo'
import { CalendarView } from '@/components/calendar/CalendarView'
import { Skeleton } from '@/components/ui/skeleton'

export default async function CalendarPage() {
  const cookieStore = await cookies()
  const isLoggedIn =
    process.env.NODE_ENV === 'development'
      ? true
      : !!cookieStore.get('accessToken')?.value

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  const queryClient = getQueryClient()
  await queryClient.prefetchQuery({
    queryKey: ipoKeys.monthly(year, month),
    queryFn: () => getMonthlyIpo(year, month),
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<CalendarSkeleton />}>
        <CalendarView isLoggedIn={isLoggedIn} />
      </Suspense>
    </HydrationBoundary>
  )
}

function CalendarSkeleton() {
  return (
    <div className="flex flex-col gap-4 px-4 py-3">
      <div className="flex items-center gap-2">
        <Skeleton className="size-7 rounded-full" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="size-7 rounded-full" />
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 42 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded" />
        ))}
      </div>
      <Skeleton className="h-5 w-20" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
