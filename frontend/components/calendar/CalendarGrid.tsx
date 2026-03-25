'use client'

import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { buildEventMap, toDateStr } from '@/lib/utils/calendar'
import type { CalendarEvent } from '@/lib/utils/calendar'
import type { IpoItem, ScheduleType } from '@/types/ipo'

interface Props {
  year: number
  month: number
  items: IpoItem[]
  today: string // 서버 기준 오늘 "YYYY-MM-DD"
  selectedDate: string
  onSelectDate: (date: string) => void
}

const DOW_LABELS = ['일', '월', '화', '수', '목', '금', '토']

const SINGLE_BADGE_COLOR: Record<'LISTING' | 'REFUND', string> = {
  LISTING: 'bg-blue-500 text-white',
  REFUND: 'bg-green-500 text-white',
}

function getCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const startDow = firstDay.getDay()

  const days: { date: Date; isCurrentMonth: boolean }[] = []

  for (let i = startDow - 1; i >= 0; i--) {
    days.push({ date: new Date(year, month - 1, -i), isCurrentMonth: false })
  }
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push({ date: new Date(year, month - 1, d), isCurrentMonth: true })
  }
  const remaining = 42 - days.length
  for (let d = 1; d <= remaining; d++) {
    days.push({ date: new Date(year, month, d), isCurrentMonth: false })
  }

  return days
}

interface SubSpan {
  item: IpoItem
  colStart: number // 0-6
  colEnd: number   // 0-6
  showLabel: boolean
  lane: number
}

/**
 * 한 주에 해당하는 청약 스팬 목록 계산
 *
 * - subEnd - subStart = 1일 (연속) → 두 날이 같은 주면 하나의 연결 바
 * - subEnd - subStart ≥ 2일 (주말·공휴일 사이) → 시작일·종료일 각각 1칸 바로 분리, 둘 다 회사명 표시
 */
function computeWeekSubSpans(
  week: { date: Date; isCurrentMonth: boolean }[],
  items: IpoItem[],
): SubSpan[] {
  const spans: SubSpan[] = []

  for (const item of items) {
    const subStart = new Date(item.subStartDate)
    const subEnd = new Date(item.subEndDate)
    subStart.setHours(0, 0, 0, 0)
    subEnd.setHours(0, 0, 0, 0)

    const dayDiff = Math.round(
      (subEnd.getTime() - subStart.getTime()) / (1000 * 60 * 60 * 24),
    )
    const isConsecutive = dayDiff === 1

    let startCol = -1
    let endCol = -1

    for (let col = 0; col < 7; col++) {
      const { date, isCurrentMonth } = week[col]
      if (!isCurrentMonth) continue
      const d = new Date(date)
      d.setHours(0, 0, 0, 0)
      if (d.getTime() === subStart.getTime()) startCol = col
      if (d.getTime() === subEnd.getTime()) endCol = col
    }

    if (isConsecutive) {
      if (startCol !== -1 && endCol !== -1) {
        spans.push({ item, colStart: startCol, colEnd: endCol, showLabel: true, lane: 0 })
      } else if (startCol !== -1) {
        spans.push({ item, colStart: startCol, colEnd: startCol, showLabel: true, lane: 0 })
      } else if (endCol !== -1) {
        spans.push({ item, colStart: endCol, colEnd: endCol, showLabel: true, lane: 0 })
      }
    } else {
      // 비연속 (주말·공휴일 사이): 둘 다 회사명 표시
      if (startCol !== -1) {
        spans.push({ item, colStart: startCol, colEnd: startCol, showLabel: true, lane: 0 })
      }
      if (endCol !== -1) {
        spans.push({ item, colStart: endCol, colEnd: endCol, showLabel: true, lane: 0 })
      }
    }
  }

  // 레인 할당 (greedy)
  spans.sort((a, b) => a.colStart - b.colStart)
  const laneEnds: number[] = []

  for (const span of spans) {
    let assigned = false
    for (let i = 0; i < laneEnds.length; i++) {
      if (laneEnds[i] < span.colStart) {
        span.lane = i
        laneEnds[i] = span.colEnd
        assigned = true
        break
      }
    }
    if (!assigned) {
      span.lane = laneEnds.length
      laneEnds.push(span.colEnd)
    }
  }

  return spans
}

export function CalendarGrid({ year, month, items, today, selectedDate, onSelectDate }: Props) {
  const eventMap = useMemo(() => buildEventMap(items), [items])

  const calendarDays = useMemo(() => getCalendarDays(year, month), [year, month])

  const weeks = useMemo(() => {
    const result: { date: Date; isCurrentMonth: boolean }[][] = []
    for (let i = 0; i < 42; i += 7) {
      const week = calendarDays.slice(i, i + 7)
      if (week.some(({ isCurrentMonth }) => isCurrentMonth)) {
        result.push(week)
      }
    }
    return result
  }, [calendarDays])

  const allWeekSpans = useMemo(
    () => weeks.map((week) => computeWeekSubSpans(week, items)),
    [weeks, items],
  )

  return (
    <div className="px-2">
      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 mb-1">
        {DOW_LABELS.map((dow, i) => (
          <div
            key={dow}
            className={cn(
              'py-1 text-center text-xs font-medium',
              i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-gray-500',
            )}
          >
            {dow}
          </div>
        ))}
      </div>

      {/* 주별 렌더링 */}
      {weeks.map((week, weekIdx) => {
        const subSpans = allWeekSpans[weekIdx]

        return (
          <div key={weekIdx} className="mb-0.5">
            <div className="grid grid-cols-7 items-start">
              {week.map(({ date, isCurrentMonth }, col) => {
                if (!isCurrentMonth) return <div key={col} />

                const dateStr = toDateStr(date)
                const isSelected = dateStr === selectedDate
                const isToday = dateStr === today
                const dow = date.getDay()

                const cellSpans = subSpans.filter(
                  (s) => s.colStart <= col && col <= s.colEnd,
                )
                const cellMaxLane =
                  cellSpans.length > 0
                    ? Math.max(...cellSpans.map((s) => s.lane))
                    : -1

                const events = (eventMap[dateStr] ?? []).filter(
                  (e): e is CalendarEvent & { type: 'LISTING' | 'REFUND' } =>
                    e.type === 'LISTING' || e.type === 'REFUND',
                )

                return (
                  <div key={dateStr} className="flex flex-col">
                    {/* 날짜 숫자 */}
                    <button
                      onClick={() => onSelectDate(dateStr)}
                      className="flex justify-center py-1"
                    >
                      <span
                        className={cn(
                          'flex size-7 items-center justify-center rounded-full text-xs font-medium',
                          isSelected && 'bg-blue-500 text-white',
                          !isSelected && isToday && 'bg-blue-100 text-blue-600',
                          !isSelected && !isToday && dow === 0 && 'text-red-400',
                          !isSelected && !isToday && dow === 6 && 'text-blue-400',
                          !isSelected && !isToday && dow !== 0 && dow !== 6 && 'text-gray-700',
                        )}
                      >
                        {date.getDate()}
                      </span>
                    </button>

                    {/*
                      청약 바:
                      - 각 셀이 자기 구간만 amber 배경 담당 → 빈 공간 없음
                      - 시작 셀에서 텍스트를 absolute로 바 전체 너비에 오버레이
                        (z-10으로 끝 셀 amber 위에 표시) → 회사명 전체 표시
                    */}
                    {cellSpans.length > 0 &&
                      Array.from({ length: cellMaxLane + 1 }).map((_, lane) => {
                        const span = cellSpans.find((s) => s.lane === lane)
                        if (!span) {
                          return <div key={lane} className="mb-px h-[14px]" />
                        }
                        const isStart = span.colStart === col
                        const isEnd = span.colEnd === col
                        const spanCols = span.colEnd - span.colStart + 1
                        return (
                          <div
                            key={`${span.item.ipoId}-${lane}`}
                            className={cn(
                              'relative mb-px h-[14px] bg-amber-400',
                              isStart && isEnd ? 'mx-0.5 rounded' :
                              isStart ? 'ml-0.5 rounded-l' :
                              isEnd ? 'mr-0.5 rounded-r' : '',
                            )}
                          >
                            {/* 시작 셀에서만 텍스트 렌더링: 바 전체 너비로 overflow */}
                            {isStart && (
                              <button
                                onClick={() =>
                                  onSelectDate(toDateStr(week[span.colStart].date))
                                }
                                className="absolute inset-y-0 left-0 z-10 flex items-center overflow-hidden text-[9px] leading-none text-white"
                                style={{ width: `calc(${spanCols * 100}% - 0px)` }}
                              >
                                <span className="truncate px-1">
                                  {span.item.companyName}
                                </span>
                              </button>
                            )}
                          </div>
                        )
                      })}

                    {/* 상장 / 환불 뱃지 */}
                    {events.length > 0 && (
                      <div className="flex flex-col gap-0.5 px-0.5 pb-0.5">
                        {events.map((event) => (
                          <span
                            key={`${event.item.ipoId}-${event.type}`}
                            className={cn(
                              'w-full truncate rounded px-0.5 py-px text-[9px] leading-tight',
                              SINGLE_BADGE_COLOR[event.type],
                            )}
                          >
                            {event.item.companyName.slice(0, 4)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
