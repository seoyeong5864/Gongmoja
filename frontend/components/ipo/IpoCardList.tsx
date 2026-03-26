'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { IpoCard } from '@/components/ipo/IpoCard'
import { SubscriptionDdayCard } from '@/components/ipo/SubscriptionDdayCard'
import { useWeeklyIpo, useToggleBookmark } from '@/hooks/queries/useIpoQueries'
import { deriveScheduleType } from '@/lib/utils/format'
import type { FilterType, IpoItem } from '@/types/ipo'

// 서버 today 기준으로 해당 아이템의 대표 이벤트 날짜 반환
// 우선순위: 진행 중 청약 > 당일 상장/환불 > 가장 가까운 미래 이벤트
function getEventDate(item: IpoItem, today: string): string {
  const t = today.slice(0, 10)
  if (item.subStartDate.slice(0, 10) <= t && t <= item.subEndDate.slice(0, 10)) return today
  if (item.listingDate && t === item.listingDate.slice(0, 10)) return item.listingDate
  if (item.refundDate && t === item.refundDate.slice(0, 10)) return item.refundDate
  const upcoming = [item.subStartDate, item.listingDate, item.refundDate]
    .filter((d): d is string => !!d && d.slice(0, 10) >= t)
    .sort()
  return upcoming[0] ?? item.subStartDate
}

interface Props {
  isLoggedIn: boolean
}

export function IpoCardList({ isLoggedIn }: Props) {
  const { data } = useWeeklyIpo()
  const serverToday = data?.today ?? undefined

  const items = useMemo(() => {
    if (!serverToday) return data?.items ?? []
    return (data?.items ?? []).filter((item) => {
      const eventDate = getEventDate(item, serverToday)
      const type = deriveScheduleType(item, eventDate)
      const relevantDate =
        type === 'LISTING'
          ? (item.listingDate?.slice(0, 10) ?? item.subEndDate.slice(0, 10))
          : type === 'REFUND'
            ? (item.refundDate?.slice(0, 10) ?? item.subEndDate.slice(0, 10))
            : item.subEndDate.slice(0, 10)
      return relevantDate >= serverToday
    })
  }, [data?.items, serverToday])

  const [filter, setFilter] = useState<FilterType>('전체')
  const { mutate: toggleBookmark } = useToggleBookmark()

  const toggleFavorite = (ipoId: number) => {
    toggleBookmark(ipoId)
  }

  const tabs: FilterType[] = isLoggedIn
    ? ['전체', '청약', '상장', '환불', '즐겨찾기']
    : ['전체', '청약', '상장', '환불']

  const ddaySubscriptions = useMemo(
    () =>
      items.filter((s) => {
        if (!serverToday) return false
        const eventDate = getEventDate(s, serverToday)
        const type = deriveScheduleType(s, eventDate)
        return type === 'SUBSCRIPTION' && eventDate.slice(0, 10) === serverToday
      }),
    [items, serverToday]
  )

  const nonDdaySchedules = useMemo(
    () =>
      items.filter((s) => {
        if (!serverToday) return true
        const eventDate = getEventDate(s, serverToday)
        const type = deriveScheduleType(s, eventDate)
        return !(type === 'SUBSCRIPTION' && eventDate.slice(0, 10) === serverToday)
      }),
    [items, serverToday]
  )

  const filtered = useMemo(() => {
    const getType = (s: IpoItem) =>
      deriveScheduleType(s, getEventDate(s, serverToday ?? s.subStartDate))
    switch (filter) {
      case '청약':
        return nonDdaySchedules.filter((s) => getType(s) === 'SUBSCRIPTION')
      case '상장':
        return nonDdaySchedules.filter((s) => getType(s) === 'LISTING')
      case '환불':
        return nonDdaySchedules.filter((s) => getType(s) === 'REFUND')
      case '즐겨찾기':
        return nonDdaySchedules.filter((s) => s.bookmarked)
      default:
        return nonDdaySchedules
    }
  }, [nonDdaySchedules, filter, serverToday])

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
              isFavorite={item.bookmarked}
              onToggleFavorite={toggleFavorite}
              isLoggedIn={isLoggedIn}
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
              eventDate={getEventDate(item, serverToday ?? item.subStartDate)}
              today={serverToday}
              isFavorite={item.bookmarked}
              onToggleFavorite={toggleFavorite}
              isLoggedIn={isLoggedIn}
            />
          ))}
        </div>
      )}
    </section>
  )
}
