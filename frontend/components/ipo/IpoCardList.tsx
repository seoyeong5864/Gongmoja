'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { IpoCard } from '@/components/ipo/IpoCard'
import { SubscriptionDdayCard } from '@/components/ipo/SubscriptionDdayCard'
import { useWeeklyIpo } from '@/hooks/queries/useIpoQueries'
import { deriveScheduleType, calcDday } from '@/lib/utils/format'
import type { FilterType } from '@/types/ipo'

interface Props {
  isLoggedIn: boolean
}

export function IpoCardList({ isLoggedIn }: Props) {
  const { data } = useWeeklyIpo()
  const serverToday = data?.today ?? undefined

  const items = useMemo(() => {
    if (!serverToday) return data?.items ?? []
    return (data?.items ?? []).filter((item) => {
      const type = deriveScheduleType(item)
      const relevantDate =
        type === 'LISTING'
          ? item.listingDate.slice(0, 10)
          : type === 'REFUND'
            ? item.refundDate.slice(0, 10)
            : item.subEndDate.slice(0, 10)
      return relevantDate >= serverToday
    })
  }, [data?.items, serverToday])

  const [filter, setFilter] = useState<FilterType>('전체')
  const [favorites, setFavorites] = useState<Set<number>>(
    () => new Set(items.filter((s) => s.bookmarked).map((s) => s.ipoId))
  )

  const toggleFavorite = (ipoId: number) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(ipoId)) next.delete(ipoId)
      else next.add(ipoId)
      return next
    })
    // TODO: POST /api/ipo/{ipoId}/bookmark
  }

  const tabs: FilterType[] = isLoggedIn
    ? ['전체', '청약', '상장', '환불', '즐겨찾기']
    : ['전체', '청약', '상장', '환불']

  const ddaySubscriptions = useMemo(
    () =>
      items.filter((s) => {
        const type = deriveScheduleType(s)
        const dday = calcDday(s.currentDate, serverToday)
        return type === 'SUBSCRIPTION' && dday === 0
      }),
    [items, serverToday]
  )

  const nonDdaySchedules = useMemo(
    () =>
      items.filter((s) => {
        const type = deriveScheduleType(s)
        const dday = calcDday(s.currentDate, serverToday)
        return !(type === 'SUBSCRIPTION' && dday === 0)
      }),
    [items, serverToday]
  )

  const filtered = useMemo(() => {
    switch (filter) {
      case '청약':
        return nonDdaySchedules.filter((s) => deriveScheduleType(s) === 'SUBSCRIPTION')
      case '상장':
        return nonDdaySchedules.filter((s) => deriveScheduleType(s) === 'LISTING')
      case '환불':
        return nonDdaySchedules.filter((s) => deriveScheduleType(s) === 'REFUND')
      case '즐겨찾기':
        return nonDdaySchedules.filter((s) => favorites.has(s.ipoId))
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
          {ddaySubscriptions.map((item) => (
            <SubscriptionDdayCard
              key={item.ipoId}
              item={item}
              today={serverToday}
              isFavorite={favorites.has(item.ipoId)}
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
              filter === tab ? 'bg-blue-500 text-white' : 'bg-white text-gray-500 shadow-sm'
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
      </div>

      {/* 카드 목록 */}
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-400">해당하는 공모주 일정이 없습니다.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((item) => (
            <IpoCard
              key={item.ipoId}
              item={item}
              today={serverToday}
              isFavorite={favorites.has(item.ipoId)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}
    </section>
  )
}
