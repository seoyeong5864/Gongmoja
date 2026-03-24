import type { IpoItem, ScheduleType } from '@/types/ipo'

export interface CalendarEvent {
  item: IpoItem
  type: ScheduleType
}

export function toDateStr(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}


/**
 * 월별 아이템으로 날짜별 이벤트 맵 생성
 * - 청약: subStartDate ~ subEndDate 전체 기간
 * - 상장: listingDate 당일
 * - 환불: refundDate 당일
 * - 각 이벤트 item에 해당 날짜를 currentDate로 주입
 */
export function buildEventMap(items: IpoItem[]): Record<string, CalendarEvent[]> {
  const eventMap: Record<string, CalendarEvent[]> = {}

  const addEvent = (item: IpoItem, dateStr: string, type: ScheduleType) => {
    if (!eventMap[dateStr]) eventMap[dateStr] = []
    const isDuplicate = eventMap[dateStr].some(
      (e) => e.item.ipoId === item.ipoId && e.type === type
    )
    if (!isDuplicate) {
      eventMap[dateStr].push({
        item: { ...item, currentDate: `${dateStr}T00:00:00` },
        type,
      })
    }
  }

  for (const item of items) {
    // 청약 기간 전체 (주말 포함)
    const subStart = new Date(item.subStartDate)
    const subEnd = new Date(item.subEndDate)
    subStart.setHours(0, 0, 0, 0)
    subEnd.setHours(0, 0, 0, 0)
    for (let d = new Date(subStart); d <= subEnd; d.setDate(d.getDate() + 1)) {
      addEvent(item, toDateStr(new Date(d)), 'SUBSCRIPTION')
    }

    // 상장일
    addEvent(item, item.listingDate.slice(0, 10), 'LISTING')

    // 환불일
    addEvent(item, item.refundDate.slice(0, 10), 'REFUND')
  }

  return eventMap
}
