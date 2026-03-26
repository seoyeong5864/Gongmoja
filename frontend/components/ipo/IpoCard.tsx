import Link from 'next/link'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BrokerBadges } from '@/components/ipo/BrokerBadges'
import { SubscriptionButton } from '@/components/ipo/SubscriptionButton'
import {
  formatDateDisplay,
  formatDday,
  formatScheduleType,
  deriveScheduleType,
  calcDday,
} from '@/lib/utils/format'
import type { IpoItem, ScheduleType } from '@/types/ipo'

interface Props {
  item: IpoItem
  eventDate: string // 이 카드가 나타내는 날짜 (SUBSCRIPTION이면 today or subStartDate, LISTING이면 listingDate, REFUND이면 refundDate)
  today?: string
  isFavorite: boolean
  onToggleFavorite: (ipoId: number) => void
  isLoggedIn: boolean
}

export function IpoCard({ item, eventDate, today, isFavorite, onToggleFavorite, isLoggedIn }: Props) {
  const scheduleType = deriveScheduleType(item, eventDate)
  const dday = calcDday(eventDate, today)
  const isToday = dday === 0

  const starButton = isLoggedIn ? (
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onToggleFavorite(item.ipoId)
      }}
    >
      <Star
        className={cn(
          'size-4 transition-colors',
          isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
        )}
      />
    </button>
  ) : null

  if (scheduleType === 'SUBSCRIPTION') {
    return (
      <Link href={`/ipo/${item.ipoId}`}>
        <div
          className={cn(
            'rounded-2xl bg-white p-5 shadow-sm',
            isToday && 'border-2 border-orange-400'
          )}
        >
          {/* 헤더 행 */}
          <div className="mb-4 flex items-center justify-between">
            <ScheduleBadge type={scheduleType} dday={dday} />
            <div className="flex items-center gap-2">
              <BrokerBadges brokers={item.brokers} />
              {starButton}
            </div>
          </div>

          {/* 회사명 */}
          <h3 className="mb-4 text-2xl font-bold">{item.companyName}</h3>

          {/* 필드 박스 */}
          <div className={cn('mb-3 rounded-xl p-4', isToday ? 'bg-orange-50' : 'bg-gray-50')}>
            <div className="flex flex-col gap-2">
              {item.finalPrice !== null ? (
                <FieldRow
                  label="확정공모가"
                  value={`${item.finalPrice.toLocaleString('ko-KR')}원`}
                />
              ) : (
                <FieldRow
                  label="희망공모가"
                  value={`${item.hopePriceMin.toLocaleString('ko-KR')} ~ ${item.hopePriceMax.toLocaleString('ko-KR')}원`}
                />
              )}
              <FieldRow
                label={
                  item.finalPrice !== null
                    ? `최소 청약금${item.minSubQty ? ` (${item.minSubQty}주)` : ''}`
                    : '예상 최소 청약금'
                }
                value={`약 ${item.minMarginAmt.toLocaleString('ko-KR')}원`}
                labelClassName={isToday ? 'text-orange-400' : undefined}
                valueClassName={isToday ? 'text-orange-500 font-bold text-lg' : 'font-medium'}
              />
            </div>
          </div>

          {/* 증권사별 경쟁률 */}
          {item.brokers.length > 0 && (
            <div className="mb-3 rounded-xl bg-gray-50 p-4">
              <p className="mb-2 text-xs text-gray-400">증권사별 경쟁률</p>
              <div className="flex items-center justify-center gap-4">
                {item.brokers.map((broker, idx) => (
                  <div key={broker.brokerName} className="flex items-center gap-4">
                    <span className="text-sm font-bold">
                      {broker.brokerName.slice(0, 2)} {Math.round(broker.rate)}:1
                    </span>
                    {idx < item.brokers.length - 1 && <span className="text-gray-300">/</span>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 청약하기 버튼 (D-Day만) */}
          {isToday && <SubscriptionButton />}
        </div>
      </Link>
    )
  }

  // LISTING / REFUND
  const dateDisplay =
    scheduleType === 'LISTING'
      ? item.listingDate
        ? formatDateDisplay(item.listingDate, dday)
        : null
      : item.refundDate
        ? formatDateDisplay(item.refundDate, dday)
        : null

  return (
    <Link href={`/ipo/${item.ipoId}`}>
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        {/* 헤더 행 */}
        <div className="mb-3 flex items-center justify-between">
          <ScheduleBadge type={scheduleType} dday={dday} />
          <div className="flex items-center gap-2">
            <BrokerBadges brokers={item.brokers.slice(0, 3)} />
            {starButton}
          </div>
        </div>

        {/* 회사명 */}
        <h3 className="mb-3 text-lg font-bold">{item.companyName}</h3>

        {/* 타입별 필드 */}
        <div className="flex flex-col gap-2">
          {scheduleType === 'LISTING' && (
            <>
              {dateDisplay && (
                <FieldRow
                  label="상장일"
                  value={dateDisplay}
                  valueClassName={isToday ? 'font-medium text-blue-500' : ''}
                />
              )}
              {item.finalPrice !== null && (
                <FieldRow
                  label="확정공모가"
                  value={`${item.finalPrice.toLocaleString('ko-KR')}원`}
                />
              )}
            </>
          )}

          {scheduleType === 'REFUND' && dateDisplay && (
            <FieldRow
              label="환불일"
              value={dateDisplay}
              valueClassName={isToday ? 'font-medium text-blue-500' : ''}
            />
          )}
        </div>
      </div>
    </Link>
  )
}

function ScheduleBadge({ type, dday }: { type: ScheduleType; dday: number }) {
  const label =
    dday < 0 ? formatScheduleType(type) : `${formatScheduleType(type)} ${formatDday(dday)}`
  const isToday = dday === 0

  const colorMap: Record<ScheduleType, { today: string; other: string }> = {
    LISTING: { today: 'bg-blue-500 text-white', other: 'bg-gray-100 text-gray-500' },
    REFUND: { today: 'bg-green-500 text-white', other: 'bg-gray-100 text-gray-500' },
    SUBSCRIPTION: { today: 'bg-orange-400 text-white', other: 'bg-amber-100 text-amber-700' },
  }

  return (
    <span
      className={cn(
        'rounded-full px-3 py-1 text-xs font-medium',
        isToday ? colorMap[type].today : colorMap[type].other
      )}
    >
      {label}
    </span>
  )
}

function FieldRow({
  label,
  value,
  labelClassName,
  valueClassName,
}: {
  label: string
  value: string
  labelClassName?: string
  valueClassName?: string
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={cn('text-gray-400', labelClassName)}>{label}</span>
      <span className={cn('text-gray-800', valueClassName)}>{value}</span>
    </div>
  )
}
