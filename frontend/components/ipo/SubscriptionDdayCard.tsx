import Link from 'next/link'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDday } from '@/lib/utils/format'
import { BrokerBadges } from '@/components/ipo/BrokerBadges'
import { SubscriptionButton } from '@/components/ipo/SubscriptionButton'
import type { IpoItem } from '@/types/ipo'

interface Props {
  item: IpoItem
  isFavorite: boolean
  onToggleFavorite: (ipoId: number) => void
  isLoggedIn: boolean
}

export function SubscriptionDdayCard({ item, isFavorite, onToggleFavorite, isLoggedIn }: Props) {
  const dday = 0

  return (
    <Link href={`/ipo/${item.ipoId}`}>
      <div className="rounded-2xl border-2 border-orange-400 bg-white p-5 shadow-sm">
        {/* 헤더 행 */}
        <div className="mb-4 flex items-center justify-between">
          <span className="rounded-full bg-orange-400 px-3 py-1 text-xs font-medium text-white">
            청약 {formatDday(dday)}
          </span>
          <div className="flex items-center gap-2">
            <BrokerBadges brokers={item.brokers} />
            {isLoggedIn && (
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
            )}
          </div>
        </div>

        {/* 회사명 */}
        <h3 className="mb-4 text-2xl font-bold">{item.companyName}</h3>

        {/* 필드 박스 */}
        <div className="mb-3 rounded-xl bg-orange-50 p-4">
          <div className="flex flex-col gap-2">
            {item.finalPrice !== null && (
              <FieldRow label="확정공모가" value={`${item.finalPrice.toLocaleString('ko-KR')}원`} />
            )}
            <FieldRow
              label={`최소 청약금${item.minSubQty ? ` (${item.minSubQty}주)` : ''}`}
              value={`${item.minMarginAmt.toLocaleString('ko-KR')}원`}
              labelClassName="text-orange-400"
              valueClassName="text-orange-500 font-bold text-lg"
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

        {/* 청약하기 버튼 */}
        <SubscriptionButton />
      </div>
    </Link>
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
      <span className={cn('text-gray-500', labelClassName)}>{label}</span>
      <span className={cn('text-gray-800', valueClassName)}>{value}</span>
    </div>
  )
}
