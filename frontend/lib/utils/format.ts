import type { ScheduleType } from '@/types/ipo'

export function formatDday(dday: number): string {
  if (dday === 0) return 'D-DAY'
  return `D-${dday}`
}

export function formatScheduleType(type: ScheduleType): string {
  const labels: Record<ScheduleType, string> = {
    SUBSCRIPTION: '청약',
    LISTING: '상장',
    REFUND: '환불',
  }
  return labels[type]
}

export function formatAmount(amount: number): string {
  return amount.toLocaleString('ko-KR') + '원'
}

// YYYY-MM-DD → "MM.DD (요일)" 또는 dday===0이면 "오늘 (MM.DD)"
export function formatDateDisplay(dateStr: string, dday: number): string {
  const date = new Date(dateStr)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const dayOfWeek = days[date.getDay()]

  if (dday === 0) return `오늘 (${month}.${day})`
  return `${month}.${day} (${dayOfWeek})`
}
