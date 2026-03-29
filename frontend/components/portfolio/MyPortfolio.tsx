'use client'

import Link from 'next/link'
import { Lock, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatAmount } from '@/lib/utils/format'
import { usePortfolioReport } from '@/hooks/queries/usePortfolioQueries'

interface Props {
  isLoggedIn: boolean
}

export function MyPortfolio({ isLoggedIn }: Props) {
  if (!isLoggedIn) {
    return <PortfolioLoginPrompt />
  }

  return <PortfolioData />
}

function PortfolioData() {
  const { data: portfolio } = usePortfolioReport()

  if (portfolio.totalParticipationCount === 0) {
    return (
      <section className="px-4 pt-4">
        <div className="mb-3 flex items-center gap-1">
          <span className="text-sm font-bold">전체 성과</span>
        </div>
        <Link href="/portfolio">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-6 text-center shadow-sm">
            <div className="flex size-12 items-center justify-center rounded-full bg-blue-50">
              <TrendingUp className="size-5 text-blue-500" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">마이데이터 연동하기</p>
              <p className="mt-1 text-xs text-gray-400">나의 투자 성과를 한눈에 확인하세요.</p>
            </div>
            <div className="w-full rounded-xl bg-blue-500 py-3 text-sm font-semibold text-white">
              연동하기
            </div>
          </div>
        </Link>
      </section>
    )
  }

  return (
    <section className="px-4 pt-4">
      <div className="mb-3 flex items-center gap-1">
        <span className="text-sm font-bold">전체 성과</span>
      </div>

      <Link href="/portfolio">
        <div className="flex flex-col gap-2">
          <div className="relative overflow-hidden rounded-2xl bg-blue-500 p-4">
            <p className="text-sm text-blue-100">총 수익</p>
            <p className="mt-1 text-3xl font-bold text-white">
              {portfolio.totalProfit >= 0 ? '+' : ''}
              {formatAmount(portfolio.totalProfit)}
            </p>
            <TrendingUp className="absolute top-4 right-4 size-6 text-blue-300" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <StatBox
              label="누적 수익률"
              value={`${portfolio.totalProfitRate >= 0 ? '+' : ''}${portfolio.totalProfitRate}%`}
              highlight
            />
            <StatBox
              label="총 참여 횟수"
              value={`${portfolio.totalParticipationCount}건`}
              highlight
            />
            <StatBox label="승률" value={`${portfolio.winRate}%`} />
          </div>
        </div>
      </Link>
    </section>
  )
}

function PortfolioLoginPrompt() {
  return (
    <section className="px-4 pt-4">
      <div className="mb-3 flex items-center gap-1">
        <span className="text-sm font-bold">전체 성과</span>
      </div>
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-6">
        <div className="flex size-12 items-center justify-center rounded-full bg-gray-100">
          <Lock className="size-5 text-gray-400" />
        </div>
        <div className="text-center">
          <p className="font-semibold">로그인하고 더 많은 정보를 확인하세요</p>
          <p className="mt-1 text-xs text-gray-400">나만의 포트폴리오와 맞춤 알림을 받아보세요.</p>
        </div>
        <Link href="/login" className="w-full">
          <Button className="w-full bg-blue-500 hover:bg-blue-600">로그인 / 회원가입</Button>
        </Link>
      </div>
    </section>
  )
}

function StatBox({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-white p-3">
      <span className="text-xs text-gray-400">{label}</span>
      <span className={`text-sm font-bold ${highlight ? 'text-blue-500' : 'text-gray-800'}`}>
        {value}
      </span>
    </div>
  )
}
