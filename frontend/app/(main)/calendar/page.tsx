import { cookies } from 'next/headers'
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { getQueryClient } from '@/lib/get-query-client'
import { ipoKeys } from '@/lib/query-keys'
import { getMonthlyIpo } from '@/lib/api/ipo'
import { CalendarView } from '@/components/calendar/CalendarView'
import { PageLoading } from '@/components/ui/PageLoading'

export default async function CalendarPage() {
  const cookieStore = await cookies()
  const isLoggedIn = !!cookieStore.get('SESSION_TOKEN')?.value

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
      <Suspense fallback={<PageLoading />}>
        <CalendarView isLoggedIn={isLoggedIn} />
      </Suspense>
    </HydrationBoundary>
  )
}
