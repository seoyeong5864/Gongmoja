import Link from 'next/link'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDateDisplay, formatDday, formatScheduleType } from '@/lib/utils/format'
import type { IpoSchedule, ScheduleType } from '@/types/ipo'

interface Props {
  schedule: IpoSchedule
  isFavorite: boolean
  onToggleFavorite: (stockId: number) => void
}

export function IpoCard({ schedule, isFavorite, onToggleFavorite }: Props) {
  const {
    stockId,
    stockName,
    scheduleType,
    dday,
    brokers,
    competitionRate,
    listingDate,
    offeringPrice,
    refundDate,
    allotmentResult,
    expectedOfferingPrice,
    isExpectedPrice,
    minSubscriptionAmount,
  } = schedule

  const isToday = dday === 0
  const dateValue =
    scheduleType === 'LISTING' && listingDate
      ? formatDateDisplay(listingDate, dday)
      : scheduleType === 'REFUND' && refundDate
        ? formatDateDisplay(refundDate, dday)
        : null

  const competitionSummary =
    competitionRate && competitionRate.length > 0
      ? competitionRate
          .slice(0, 2)
          .map((c) => `${c.brokerName}(${c.rate}:1)`)
          .join(', ') + (competitionRate.length > 2 ? ` 외 ${competitionRate.length - 2}건` : '')
      : null

  return (
    <Link href={`/ipo/${stockId}`}>
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        {/* 헤더 행 */}
        <div className="mb-3 flex items-center justify-between">
          <ScheduleBadge type={scheduleType} dday={dday} />
          <div className="flex items-center gap-2">
            <BrokerInitials brokers={brokers} />
            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onToggleFavorite(stockId)
              }}
            >
              <Star
                className={cn(
                  'size-4 transition-colors',
                  isFavorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300',
                )}
              />
            </button>
          </div>
        </div>

        {/* 회사명 */}
        <h3 className="mb-3 text-lg font-bold">{stockName}</h3>

        {/* 타입별 필드 */}
        <div className="flex flex-col gap-2">
          {scheduleType === 'LISTING' && (
            <>
              {dateValue && (
                <FieldRow
                  label="상장일"
                  value={dateValue}
                  valueClassName={isToday ? 'font-medium text-blue-500' : ''}
                />
              )}
              {offeringPrice && <FieldRow label="확정공모가" value={offeringPrice} />}
            </>
          )}

          {scheduleType === 'REFUND' && (
            <>
              {dateValue && (
                <FieldRow
                  label="환불일"
                  value={dateValue}
                  valueClassName={isToday ? 'font-medium text-blue-500' : ''}
                />
              )}
              {allotmentResult && (
                <FieldRow
                  label="배정결과"
                  value={allotmentResult}
                  valueClassName="font-medium text-blue-500"
                />
              )}
            </>
          )}

          {scheduleType === 'SUBSCRIPTION' && (
            <>
              {expectedOfferingPrice && (
                <FieldRow label="희망공모가" value={expectedOfferingPrice} />
              )}
              {minSubscriptionAmount !== undefined && (
                <FieldRow
                  label={isExpectedPrice ? '예상 최소 청약금' : '최소 청약금'}
                  value={`약 ${minSubscriptionAmount.toLocaleString('ko-KR')}원`}
                  valueClassName="font-medium"
                />
              )}
            </>
          )}
        </div>

        {/* 구분선 + 기관별 + 상세보기 */}
        <div className="mt-3 flex items-center justify-between border-t pt-3">
          <span className="text-xs text-gray-400">
            {competitionSummary ? `기관별: ${competitionSummary}` : ''}
          </span>
          <span className="text-xs font-medium text-blue-500">상세보기 &gt;</span>
        </div>
      </div>
    </Link>
  )
}

function ScheduleBadge({ type, dday }: { type: ScheduleType; dday: number }) {
  const label = `${formatScheduleType(type)} ${formatDday(dday)}`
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
        isToday ? colorMap[type].today : colorMap[type].other,
      )}
    >
      {label}
    </span>
  )
}

function BrokerInitials({ brokers }: { brokers: string[] }) {
  return (
    <div className="flex gap-1">
      {brokers.slice(0, 3).map((broker) => (
        <span key={broker} className="text-xs text-gray-400">
          {broker}
        </span>
      ))}
    </div>
  )
}

function FieldRow({
  label,
  value,
  valueClassName,
}: {
  label: string
  value: string
  valueClassName?: string
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-400">{label}</span>
      <span className={cn('text-gray-800', valueClassName)}>{value}</span>
    </div>
  )
}
