import { cookies } from 'next/headers'
import Link from 'next/link'
import { Suspense } from 'react'
import { Lock, TrendingUp } from 'lucide-react'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { getQueryClient } from '@/lib/get-query-client'
import { portfolioKeys } from '@/lib/query-keys'
import {
  getPortfolioReport,
  getOwnedIpos,
  getRealizedIpos,
  getMonthlyHistory,
} from '@/lib/api/portfolio'
import { PortfolioSummary } from '@/components/portfolio/PortfolioSummary'
import { OwnedIpoList } from '@/components/portfolio/OwnedIpoList'
import { RealizedIpoList } from '@/components/portfolio/RealizedIpoList'
import { MonthlyChart } from '@/components/portfolio/MonthlyChart'
import { PortfolioConnectWizard } from '@/components/portfolio/PortfolioConnectWizard'
import { Skeleton } from '@/components/ui/skeleton'

export default async function PortfolioPage() {
  const cookieStore = await cookies()
  const isLoggedIn = !!cookieStore.get('SESSION_TOKEN')?.value

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col gap-4 p-4">
        {/* 로그인 유도 카드 */}
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-8 text-center shadow-sm">
          <div className="flex size-14 items-center justify-center rounded-full bg-blue-50">
            <Lock className="size-6 text-blue-400" />
          </div>
          <div>
            <p className="text-base font-bold text-slate-900">
              로그인하고 더 많은 정보를 확인하세요
            </p>
            <p className="mt-1 text-xs text-gray-500">
              나만의 포트폴리오와 맞춤 알림을 받아보세요.
            </p>
          </div>
          <Link
            href="/login"
            className="mt-1 w-full rounded-xl bg-blue-500 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-600"
          >
            로그인 / 회원가입
          </Link>
        </div>

        {/* 흐릿한 포트폴리오 프리뷰 */}
        <div className="relative overflow-hidden rounded-2xl">
          <div className="pointer-events-none blur-sm select-none">
            {/* 요약 */}
            <section className="flex flex-col gap-2">
              <div className="relative overflow-hidden rounded-2xl bg-blue-500 p-4">
                <p className="text-sm text-blue-100">총 수익</p>
                <p className="mt-1 text-3xl font-bold text-white">+420,000원</p>
                <TrendingUp className="absolute top-4 right-4 size-6 text-blue-300" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  ['누적 수익률', '+17.9%'],
                  ['총 참여 횟수', '17건'],
                  ['승률', '71%'],
                ].map(([label, value]) => (
                  <div key={label} className="flex flex-col gap-1 rounded-2xl bg-white p-3">
                    <span className="text-xs text-gray-400">{label}</span>
                    <span className="text-sm font-bold text-blue-500">{value}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 보유 목록 */}
            <section className="mt-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-900">• 보유 중인 공모 청약</span>
              </div>
              <div className="flex flex-col gap-3">
                {['에이아이봇', '바이오로직스'].map((name) => (
                  <div key={name} className="rounded-2xl bg-white p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">{name}</p>
                        <p className="mt-0.5 text-xs text-gray-400">
                          예상 수익금 <span className="text-blue-500">+9,020원</span>
                        </p>
                      </div>
                      <span className="text-lg font-bold text-blue-500">+20%</span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {['공모가', '현재가', '배정'].map((label) => (
                        <div key={label} className="flex flex-col gap-0.5">
                          <span className="text-xs text-gray-400">{label}</span>
                          <span className="text-sm font-medium text-gray-900">—</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 월별 차트 */}
            <section className="mt-4">
              <h2 className="mb-4 text-sm font-bold text-gray-900">월별 참여 현황</h2>
              <div className="rounded-2xl bg-white p-4">
                <div className="flex h-[130px] items-end gap-1">
                  {[2, 3, 5, 3, 4, 1, 2, 4, 3, 5, 2, 3].map((v, i) => (
                    <div key={i} className="flex h-full flex-1 flex-col items-center justify-end">
                      <div
                        className="w-full max-w-8 rounded-t-md bg-blue-100"
                        style={{ height: v * 16 }}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex gap-1">
                  {Array.from({ length: 12 }, (_, i) => (
                    <span key={i} className="flex-1 text-center text-xs text-gray-400">
                      {i + 1}월
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* 오버레이 배지 */}
          <div className="absolute inset-0 flex items-start justify-center pt-8">
            <div className="flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 shadow-md">
              <Lock className="size-3.5 text-gray-500" />
              <span className="text-xs font-medium text-gray-700">로그인이 필요한 메뉴입니다</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const queryClient = getQueryClient()

  let isConnected = false
  try {
    const report = await queryClient.fetchQuery({ queryKey: portfolioKeys.report(), queryFn: getPortfolioReport })
    isConnected = report.totalParticipationCount > 0
  } catch {
    isConnected = false
  }

  await Promise.all([
    queryClient.prefetchQuery({ queryKey: portfolioKeys.owned(), queryFn: getOwnedIpos }),
    queryClient.prefetchQuery({ queryKey: portfolioKeys.realized(), queryFn: getRealizedIpos }),
    queryClient.prefetchQuery({ queryKey: portfolioKeys.history(), queryFn: getMonthlyHistory }),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PortfolioConnectWizard isConnected={isConnected} />
      <Suspense fallback={<PortfolioPageSkeleton />}>
        <div className="flex min-h-full flex-col pb-4">
          <PortfolioSummary />
          <OwnedIpoList />
          <RealizedIpoList />
          <MonthlyChart />
        </div>
      </Suspense>
    </HydrationBoundary>
  )
}

function PortfolioPageSkeleton() {
  return (
    <div className="flex min-h-full flex-col pb-4">
      {/* 요약 */}
      <section className="px-4 pt-4">
        <Skeleton className="mb-1 h-3 w-14" />
        <Skeleton className="mb-3 h-4 w-20" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-[88px] w-full rounded-2xl" />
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

      {/* 목록 */}
      {(['보유 중인 공모 청약', '실현 완료된 공모 청약'] as const).map((title) => (
        <section key={title} className="px-4 pt-6">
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
      ))}

      {/* 차트 */}
      <section className="px-4 pt-6 pb-6">
        <Skeleton className="mb-4 h-4 w-28" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </section>
    </div>
  )
}
