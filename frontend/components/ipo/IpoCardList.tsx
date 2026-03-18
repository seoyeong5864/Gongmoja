'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { IpoCard } from '@/components/ipo/IpoCard'
import { SubscriptionDdayCard } from '@/components/ipo/SubscriptionDdayCard'
import { useWeeklyIpo } from '@/hooks/queries/useIpoQueries'

type FilterType = '전체' | '청약' | '상장' | '환불' | '즐겨찾기'

interface Props {
  isLoggedIn: boolean
}

export function IpoCardList({ isLoggedIn }: Props) {
  const { data: schedules } = useWeeklyIpo()

  const [filter, setFilter] = useState<FilterType>('전체')
  const [favorites, setFavorites] = useState<Set<number>>(
    () => new Set(schedules.filter((s) => s.isFavorite).map((s) => s.stockId)),
  )

  const toggleFavorite = (stockId: number) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(stockId)) next.delete(stockId)
      else next.add(stockId)
      return next
    })
    // TODO: POST /api/ipo/{stockId}/favorite
  }

  const tabs: FilterType[] = isLoggedIn
    ? ['전체', '청약', '상장', '환불', '즐겨찾기']
    : ['전체', '청약', '상장', '환불']

  const ddaySubscriptions = useMemo(
    () => schedules.filter((s) => s.scheduleType === 'SUBSCRIPTION' && s.isSubscriptionDday),
    [schedules],
  )

  const nonDdaySchedules = useMemo(
    () => schedules.filter((s) => !(s.scheduleType === 'SUBSCRIPTION' && s.isSubscriptionDday)),
    [schedules],
  )

  const filtered = useMemo(() => {
    switch (filter) {
      case '청약':
        return nonDdaySchedules.filter((s) => s.scheduleType === 'SUBSCRIPTION')
      case '상장':
        return nonDdaySchedules.filter((s) => s.scheduleType === 'LISTING')
      case '환불':
        return nonDdaySchedules.filter((s) => s.scheduleType === 'REFUND')
      case '즐겨찾기':
        return nonDdaySchedules.filter((s) => favorites.has(s.stockId))
      default:
        return nonDdaySchedules
    }
  }, [nonDdaySchedules, filter, favorites])

  const totalCount = ddaySubscriptions.length + filtered.length

  return (
    <section className="flex flex-col gap-4 px-4 pt-4">
      {/* 청약 D-Day 카드 */}
      {ddaySubscriptions.length > 0 && (
        <div className="flex flex-col gap-3">
          {ddaySubscriptions.map((schedule) => (
            <SubscriptionDdayCard
              key={schedule.stockId}
              schedule={schedule}
              isFavorite={favorites.has(schedule.stockId)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}

      {/* 필터 탭 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cn(
              'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              filter === tab ? 'bg-blue-500 text-white' : 'bg-white text-gray-500 shadow-sm',
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 이번주 일정 헤더 */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold">
          이번주 일정 <span className="text-blue-500">{totalCount}건</span>
        </p>
        <span className="text-xs text-gray-400">필터 편집</span>
      </div>

      {/* 카드 목록 */}
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-400">해당하는 공모주 일정이 없습니다.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((schedule) => (
            <IpoCard
              key={schedule.stockId}
              schedule={schedule}
              isFavorite={favorites.has(schedule.stockId)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}
    </section>
  )
}
