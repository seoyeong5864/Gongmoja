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
      <Suspense fallback={<CalendarSkeleton />}>
        <CalendarView isLoggedIn={isLoggedIn} />
      </Suspense>
    </HydrationBoundary>
  )
}

function CalendarSkeleton() {
  return (
    <div className="flex flex-col pb-4">
      {/* 달력 카드 */}
      <div className="mx-4 mt-3 rounded-2xl bg-white shadow-md ring-1 ring-gray-100">
        {/* 헤더: 이전/다음 + 월 타이틀 */}
        <div className="flex items-center justify-between px-4 py-3">
          <Skeleton className="size-7 rounded-full" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="size-7 rounded-full" />
        </div>
        {/* 범례 */}
        <div className="flex items-center justify-end gap-3 px-4 pb-2">
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 w-10" />
          <Skeleton className="h-3 w-10" />
        </div>
        {/* 요일 헤더 */}
        <div className="grid grid-cols-7 px-2">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="mx-auto mb-1 h-3 w-4" />
          ))}
        </div>
        {/* 날짜 그리드 (5주) — 날짜 원 + 청약 바 + 배지 높이 반영 */}
        <div className="px-2 pb-3">
          {Array.from({ length: 5 }).map((_, week) => (
            <div key={week} className="mb-0.5">
              {/* 날짜 원 행 */}
              <div className="grid grid-cols-7">
                {Array.from({ length: 7 }).map((_, day) => (
                  <div key={day} className="flex justify-center py-1">
                    <Skeleton className="size-7 rounded-full" />
                  </div>
                ))}
              </div>
              {/* 청약 바 행 */}
              <div className="grid grid-cols-7 gap-x-0.5 px-0.5">
                {Array.from({ length: 7 }).map((_, day) => (
                  <Skeleton key={day} className="mb-px h-[14px] rounded" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 선택 날짜 섹션 */}
      <div className="mt-5 px-4">
        {/* 날짜 헤딩 */}
        <Skeleton className="mb-3 h-5 w-20" />
        {/* 필터 탭 */}
        <div className="mb-3 flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-14 rounded-full" />
          ))}
        </div>
        {/* 카드 목록 */}
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[148px] w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  )
}
