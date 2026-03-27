import type { IpoItem, ScheduleType } from '@/types/ipo'

// eventDate 기준으로 scheduleType 파생
export function deriveScheduleType(item: IpoItem, eventDate: string): ScheduleType {
  const d = eventDate.slice(0, 10)
  if (item.listingDate && d === item.listingDate.slice(0, 10)) return 'LISTING'
  if (item.refundDate && d === item.refundDate.slice(0, 10)) return 'REFUND'
  return 'SUBSCRIPTION'
}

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

// YYYY-MM-DD or ISO datetime → "MM.DD (요일)" 또는 dday===0이면 "오늘 (MM.DD)"
export function formatDateDisplay(dateStr: string, dday: number): string {
  const date = new Date(dateStr)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const dayOfWeek = days[date.getDay()]

  if (dday === 0) return `오늘 (${month}.${day})`
  return `${month}.${day} (${dayOfWeek})`
}


export function formatRelativeTime(createdAt: string): string {
  const diffMin = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000)
  if (diffMin < 1) return '방금'
  if (diffMin < 60) return `${diffMin}분 전`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour}시간 전`
  return `${Math.floor(diffHour / 24)}일 전`
}

// ISO 타임스탬프 → "MM.DD HH:mm" (이미 포맷된 문자열이면 그대로 반환)
// new Date() 대신 문자열 직접 파싱 → 서버/클라이언트 타임존 불일치로 인한 hydration 오류 방지
export function formatNewsDate(dateStr: string): string {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/)
  if (!match) return dateStr
  const [, , month, day, hours, minutes] = match
  return `${month}.${day} ${hours}:${minutes}`
}

// 기준일 대비 D-day 계산 (양수 = 미래, 0 = 오늘, 음수 = 과거)
// refDateStr 미지정 시 클라이언트 로컬 날짜 사용 (fallback)
export function calcDday(dateStr: string, refDateStr?: string): number {
  const today = refDateStr ? new Date(refDateStr) : new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}
