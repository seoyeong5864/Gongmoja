import { cookies } from 'next/headers'
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { getQueryClient } from '@/lib/get-query-client'
import { portfolioKeys, ipoKeys } from '@/lib/query-keys'
import { getPortfolioReport } from '@/lib/api/portfolio'
import { getWeeklyIpo } from '@/lib/api/ipo'
import { MyPortfolio } from '@/components/portfolio/MyPortfolio'
import { IpoCardList } from '@/components/ipo/IpoCardList'
import { PageLoading } from '@/components/ui/PageLoading'

export default async function HomePage() {
  const cookieStore = await cookies()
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
      <Suspense fallback={<PageLoading />}>
        <div className="flex min-h-full flex-col gap-2 pb-4">
          <MyPortfolio isLoggedIn={isLoggedIn} />
          <IpoCardList isLoggedIn={isLoggedIn} />
        </div>
      </Suspense>
    </HydrationBoundary>
  )
}
