'use client'

import { useMonthlyHistory } from '@/hooks/queries/usePortfolioQueries'

const BAR_MAX_HEIGHT = 100 // px

export function MonthlyChart() {
  const { data: history } = useMonthlyHistory()

  const maxCount = Math.max(...history.map((h) => h.participationCount), 1)
  const currentMonth = new Date().getMonth() + 1

  return (
    <section className="px-4 pt-6 pb-6">
      <h2 className="mb-4 text-sm font-bold text-gray-900">월별 참여 현황</h2>

      <div className="rounded-2xl bg-white p-4">
        {/* 바 차트 영역 */}
        <div className="flex items-end gap-1" style={{ height: BAR_MAX_HEIGHT + 30 }}>
          {history.map((item) => {
            const barHeight = Math.max(
              (item.participationCount / maxCount) * BAR_MAX_HEIGHT,
              6,
            )
            const isCurrentMonth = item.month === currentMonth

            return (
              <div
                key={item.month}
                className="flex flex-1 flex-col items-center justify-end"
                style={{ height: '100%' }}
              >
                {/* 참여 횟수 */}
                <span className="mb-1 text-xs text-gray-400">
                  {item.participationCount}
                </span>
                {/* 바 */}
                <div
                  className={`w-full max-w-[32px] rounded-t-md ${
                    isCurrentMonth ? 'bg-blue-500' : 'bg-blue-100'
                  }`}
                  style={{ height: barHeight }}
                />
              </div>
            )
          })}
        </div>

        {/* 월 라벨 */}
        <div className="mt-2 flex gap-1">
          {history.map((item) => {
            const isCurrentMonth = item.month === currentMonth
            return (
              <span
                key={item.month}
                className={`flex-1 text-center text-xs ${
                  isCurrentMonth ? 'font-bold text-blue-500' : 'text-gray-400'
                }`}
              >
                {item.month}월
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}
