import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { getQueryClient } from '@/lib/get-query-client'
import { portfolioKeys } from '@/lib/query-keys'
import { getPortfolioReport, getOwnedIpos, getRealizedIpos, getMonthlyHistory } from '@/lib/api/portfolio'
import { PortfolioSummary } from '@/components/portfolio/PortfolioSummary'
import { OwnedIpoList } from '@/components/portfolio/OwnedIpoList'
import { RealizedIpoList } from '@/components/portfolio/RealizedIpoList'
import { MonthlyChart } from '@/components/portfolio/MonthlyChart'
import { Skeleton } from '@/components/ui/skeleton'

export default async function PortfolioPage() {
  const cookieStore = await cookies()
  const isLoggedIn =
    process.env.NODE_ENV === 'development'
      ? true
      : !!cookieStore.get('accessToken')?.value

  if (!isLoggedIn) {
    redirect('/login')
  }

  const queryClient = getQueryClient()
  await Promise.all([
    queryClient.prefetchQuery({ queryKey: portfolioKeys.report(), queryFn: getPortfolioReport }),
    queryClient.prefetchQuery({ queryKey: portfolioKeys.owned(), queryFn: getOwnedIpos }),
    queryClient.prefetchQuery({ queryKey: portfolioKeys.realized(), queryFn: getRealizedIpos }),
    queryClient.prefetchQuery({ queryKey: portfolioKeys.history(), queryFn: getMonthlyHistory }),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="flex flex-col pb-4">
        <Suspense fallback={<SummarySkeleton />}>
          <PortfolioSummary />
        </Suspense>

        <Suspense fallback={<ListSkeleton title="보유 중인 공모 청약" />}>
          <OwnedIpoList />
        </Suspense>

        <Suspense fallback={<ListSkeleton title="실현 완료된 공모 청약" />}>
          <RealizedIpoList />
        </Suspense>

        <Suspense fallback={<ChartSkeleton />}>
          <MonthlyChart />
        </Suspense>
      </div>
    </HydrationBoundary>
  )
}

function SummarySkeleton() {
  return (
    <section className="px-4 pt-4">
      <Skeleton className="mb-1 h-3 w-14" />
      <Skeleton className="mb-3 h-4 w-20" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-1 rounded-2xl bg-white p-3">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="mt-1 h-4 w-10" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ListSkeleton({ title }: { title: string }) {
  return (
    <section className="px-4 pt-6">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-bold text-gray-900">• {title}</span>
        <Skeleton className="h-3 w-10" />
      </div>
      <div className="flex flex-col gap-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <Skeleton className="h-5 w-28" />
                <Skeleton className="mt-1 h-3 w-24" />
              </div>
              <Skeleton className="h-6 w-12" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="flex flex-col gap-0.5">
                  <Skeleton className="h-3 w-8" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function ChartSkeleton() {
  return (
    <section className="px-4 pt-6 pb-6">
      <Skeleton className="mb-4 h-4 w-28" />
      <Skeleton className="h-48 w-full rounded-2xl" />
    </section>
  )
}
