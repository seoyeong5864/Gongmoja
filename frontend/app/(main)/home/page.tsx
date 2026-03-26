import { cookies } from 'next/headers'
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { getQueryClient } from '@/lib/get-query-client'
import { portfolioKeys, ipoKeys } from '@/lib/query-keys'
import { getPortfolioReport } from '@/lib/api/portfolio'
import { getWeeklyIpo } from '@/lib/api/ipo'
import { MyPortfolio } from '@/components/portfolio/MyPortfolio'
import { IpoCardList } from '@/components/ipo/IpoCardList'
import { Skeleton } from '@/components/ui/skeleton'

export default async function HomePage() {
  const cookieStore = await cookies()
  console.log(cookieStore)
  const isLoggedIn = !!cookieStore.get('SESSION_TOKEN')?.value

  const queryClient = getQueryClient()

  await Promise.all([
    queryClient.prefetchQuery({ queryKey: ipoKeys.weekly(), queryFn: getWeeklyIpo }),
    ...(isLoggedIn
      ? [
          queryClient.prefetchQuery({
            queryKey: portfolioKeys.report(),
            queryFn: getPortfolioReport,
          }),
        ]
      : []),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="flex flex-col gap-2 pb-4">
        <Suspense fallback={<PortfolioSkeleton />}>
          <MyPortfolio isLoggedIn={isLoggedIn} />
        </Suspense>
        <Suspense fallback={<IpoListSkeleton />}>
          <IpoCardList isLoggedIn={isLoggedIn} />
        </Suspense>
      </div>
    </HydrationBoundary>
  )
}

function PortfolioSkeleton() {
  return (
    <section className="px-4 pt-4">
      {/* "전체 성과" 레이블 */}
      <Skeleton className="mb-3 h-4 w-14" />
      <div className="flex flex-col gap-2">
        {/* 총 수익 블루 카드 */}
        <Skeleton className="h-[88px] w-full rounded-2xl" />
        {/* 통계 3칸 */}
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-1 rounded-2xl bg-white p-3">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="mt-1 h-5 w-10" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function IpoListSkeleton() {
  return (
    <section className="flex flex-col gap-4 px-4 pt-4">
      {/* D-Day 카드 */}
      <Skeleton className="h-[220px] w-full rounded-2xl" />
      {/* 필터 탭 */}
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-14 rounded-full" />
        ))}
      </div>
      {/* "이번주 일정 N건" */}
      <Skeleton className="h-4 w-24" />
      {/* IPO 카드들 */}
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-[148px] w-full rounded-2xl" />
      ))}
    </section>
  )
}
