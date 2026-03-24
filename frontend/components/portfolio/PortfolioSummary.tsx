'use client'

import { TrendingUp } from 'lucide-react'
import { formatAmount } from '@/lib/utils/format'
import { usePortfolioSummary } from '@/hooks/queries/usePortfolioQueries'

export function PortfolioSummary() {
  const { data: summary } = usePortfolioSummary()

  return (
    <section className="px-4 pt-4">
      <h2 className="mb-1 text-xs font-medium text-gray-500">요약 지표</h2>
      <div className="mb-3 flex items-center gap-1">
        <span className="text-sm font-bold text-gray-900">📊 전체 성과</span>
      </div>

      <div className="flex flex-col gap-2">
        {/* 총 수익 카드 */}
        <div className="relative overflow-hidden rounded-2xl bg-blue-500 p-4">
          <p className="text-sm text-blue-100">총 수익</p>
          <p className="mt-1 text-3xl font-bold text-white">
            {summary.totalProfit >= 0 ? '+' : ''}{formatAmount(summary.totalProfit)}
          </p>
          <TrendingUp className="absolute right-4 top-4 size-6 text-blue-300" />
        </div>

        {/* 3개 통계 박스 */}
        <div className="grid grid-cols-3 gap-2">
          <StatBox
            label="누적 수익률"
            value={`${summary.cumulativeReturn >= 0 ? '+' : ''}${summary.cumulativeReturn}%`}
            highlight
          />
          <StatBox
            label="총 참여 횟수"
            value={`${summary.totalParticipation}건`}
            highlight
          />
          <StatBox label="승률" value={`${summary.winRate}%`} />
        </div>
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
