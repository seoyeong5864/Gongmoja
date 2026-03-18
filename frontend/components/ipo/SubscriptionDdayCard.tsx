import Link from 'next/link'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatDday } from '@/lib/utils/format'
import type { IpoSchedule } from '@/types/ipo'

interface Props {
  schedule: IpoSchedule
  isFavorite: boolean
  onToggleFavorite: (stockId: number) => void
}

export function SubscriptionDdayCard({ schedule, isFavorite, onToggleFavorite }: Props) {
  const {
    stockId,
    stockName,
    dday,
    offeringPrice,
    minSubscriptionAmount,
    minShares,
    closingTime,
    brokers,
    avgAllotment,
  } = schedule

  return (
    <Link href={`/ipo/${stockId}`}>
      <div className="rounded-2xl border-2 border-orange-400 bg-white p-4 shadow-sm">
        {/* 헤더 행 */}
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-full bg-orange-400 px-3 py-1 text-xs font-medium text-white">
            청약 {formatDday(dday)}
          </span>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {brokers.slice(0, 3).map((broker) => (
                <span key={broker} className="text-xs text-gray-400">
                  {broker}
                </span>
              ))}
            </div>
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
        <h3 className="mb-4 text-xl font-bold">{stockName}</h3>

        {/* 필드 */}
        <div className="flex flex-col gap-3">
          {offeringPrice && <FieldRow label="확정공모가" value={offeringPrice} />}
          {minSubscriptionAmount !== undefined && (
            <FieldRow
              label={`최소 청약금${minShares ? ` (${minShares}주)` : ''}`}
              value={`${minSubscriptionAmount.toLocaleString('ko-KR')}원`}
              valueClassName="text-orange-500 font-bold text-base"
            />
          )}
          {closingTime && <FieldRow label="청약 마감" value={closingTime} />}
        </div>

        {/* 증권사별 경쟁률 */}
        {avgAllotment && avgAllotment.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-xs text-gray-400">증권사별 평균 배정</p>
            <div className="flex items-center gap-3">
              {avgAllotment.map((item, idx) => (
                <div key={item.brokerName} className="flex items-center gap-3">
                  <span className="text-sm">
                    {item.brokerName} <span className="font-medium">{item.shares}주</span>
                  </span>
                  {idx < avgAllotment.length - 1 && (
                    <span className="text-gray-300">|</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 청약하기 버튼 */}
        <Button
          className="mt-4 w-full bg-orange-400 hover:bg-orange-500"
          onClick={(e) => e.stopPropagation()}
        >
          지금 청약하기
        </Button>
      </div>
    </Link>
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
