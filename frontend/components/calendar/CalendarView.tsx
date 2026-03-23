'use client'

import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'
import { CalendarHeader } from '@/components/calendar/CalendarHeader'
import { CalendarGrid } from '@/components/calendar/CalendarGrid'
import { IpoCard } from '@/components/ipo/IpoCard'
import { SubscriptionDdayCard } from '@/components/ipo/SubscriptionDdayCard'
import { useMonthlyIpo } from '@/hooks/queries/useIpoQueries'
import { calcDday } from '@/lib/utils/format'
import { buildEventMap, toDateStr } from '@/lib/utils/calendar'
import type { FilterType, IpoItem, ScheduleType } from '@/types/ipo'

interface Props {
  isLoggedIn: boolean
}

export function CalendarView({ isLoggedIn }: Props) {
  // 초기값은 클라이언트 날짜로, API 응답 후 서버 날짜로 교체
  const clientToday = toDateStr(new Date())
  const clientYear = new Date().getFullYear()
  const clientMonth = new Date().getMonth() + 1

  const [year, setYear] = useState(clientYear)
  const [month, setMonth] = useState(clientMonth)
  const [selectedDate, setSelectedDate] = useState(clientToday)
  const [filter, setFilter] = useState<FilterType>('전체')
  const [favorites, setFavorites] = useState<Set<number>>(new Set())

  const { data } = useMonthlyIpo(year, month)
  const items = data?.items ?? []
  // 서버 기준 오늘 날짜 (API currentDate 필드), 없으면 클라이언트 날짜 fallback
  const serverToday = data?.today ?? clientToday

  useEffect(() => {
    setFavorites(new Set(items.filter((s) => s.bookmarked).map((s) => s.ipoId)))
  }, [items])

  // 월 이동 범위: serverToday 기준 ± 1
  const getOffset = (y: number, m: number) => y * 12 + m
  const todayYear = parseInt(serverToday.slice(0, 4), 10)
  const todayMonth = parseInt(serverToday.slice(5, 7), 10)
  const currentOffset = getOffset(todayYear, todayMonth)
  const viewOffset = getOffset(year, month)
  const canGoPrev = viewOffset > currentOffset - 1
  const canGoNext = viewOffset < currentOffset + 1

  const handlePrevMonth = () => {
    if (!canGoPrev) return
    const newMonth = month === 1 ? 12 : month - 1
    const newYear = month === 1 ? year - 1 : year
    setYear(newYear)
    setMonth(newMonth)
    setSelectedDate(`${newYear}-${String(newMonth).padStart(2, '0')}-01`)
    setFilter('전체')
  }

  const handleNextMonth = () => {
    if (!canGoNext) return
    const newMonth = month === 12 ? 1 : month + 1
    const newYear = month === 12 ? year + 1 : year
    setYear(newYear)
    setMonth(newMonth)
    setSelectedDate(`${newYear}-${String(newMonth).padStart(2, '0')}-01`)
    setFilter('전체')
  }

  const toggleFavorite = (ipoId: number) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(ipoId)) next.delete(ipoId)
      else next.add(ipoId)
      return next
    })
    // TODO: POST /api/ipo/{ipoId}/bookmark
  }

  const eventMap = useMemo(() => buildEventMap(items), [items])
  const dateEvents = useMemo(() => eventMap[selectedDate] ?? [], [eventMap, selectedDate])

  // 선택 날짜가 서버 기준 오늘인지 여부
  const isSelectedToday = selectedDate === serverToday

  const ddaySubscriptions = useMemo(
    () =>
      isSelectedToday
        ? dateEvents.filter(({ type }) => type === 'SUBSCRIPTION').map(({ item }) => item)
        : [],
    [dateEvents, isSelectedToday]
  )

  const nonDdayItems = useMemo(
    () =>
      dateEvents
        .filter(({ type }) => !(type === 'SUBSCRIPTION' && isSelectedToday))
        .map(({ item }) => item),
    [dateEvents, isSelectedToday]
  )

  const filteredItems = useMemo(() => {
    const typeFor = (item: IpoItem): ScheduleType => {
      const ev = dateEvents.find((e) => e.item.ipoId === item.ipoId)
      return ev?.type ?? 'SUBSCRIPTION'
    }
    switch (filter) {
      case '청약':
        return nonDdayItems.filter((s) => typeFor(s) === 'SUBSCRIPTION')
      case '상장':
        return nonDdayItems.filter((s) => typeFor(s) === 'LISTING')
      case '환불':
        return nonDdayItems.filter((s) => typeFor(s) === 'REFUND')
      case '즐겨찾기':
        return nonDdayItems.filter((s) => favorites.has(s.ipoId))
      default:
        return nonDdayItems
    }
  }, [nonDdayItems, filter, favorites, dateEvents])

  const tabs: FilterType[] = isLoggedIn
    ? ['전체', '청약', '상장', '환불', '즐겨찾기']
    : ['전체', '청약', '상장', '환불']

  const selectedDay = parseInt(selectedDate.split('-')[2], 10)

  return (
    <div className="flex flex-col pb-4">
      {/* 달력 카드 */}
      <div className="mx-4 mt-3 rounded-2xl bg-white shadow-md shadow-gray-200/80 ring-1 ring-gray-100">
        <CalendarHeader
          year={year}
          month={month}
          canGoPrev={canGoPrev}
          canGoNext={canGoNext}
          onPrev={handlePrevMonth}
          onNext={handleNextMonth}
        />

        {/* 범례 */}
        <div className="flex items-center justify-end gap-3 px-4 pb-2">
          <Legend color="bg-amber-400" label="청약" />
          <Legend color="bg-green-500" label="환불" />
          <Legend color="bg-blue-500" label="상장" />
        </div>

        {/* 달력 그리드 */}
        <CalendarGrid
          year={year}
          month={month}
          items={items}
          today={serverToday}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />
        <div className="pb-3" />
      </div>

      {/* 선택 날짜 카드 섹션 */}
      <div className="mt-5 px-4">
        <h2 className="mb-3 text-base font-bold">
          {month}월 {selectedDay}일
        </h2>

        {/* 필터 탭 */}
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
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

        {/* 카드 목록 */}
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
          {filteredItems.map((item) => (
            <IpoCard
              key={item.ipoId}
              item={item}
              today={serverToday}
              isFavorite={favorites.has(item.ipoId)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
          {ddaySubscriptions.length === 0 && filteredItems.length === 0 && (
            <p className="py-10 text-center text-sm text-gray-400">
              해당 날짜의 공모주 일정이 없습니다.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1">
      <span className={cn('size-2 rounded-full', color)} />
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  )
}
