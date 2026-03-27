'use client'

import Link from 'next/link'
import { formatAmount } from '@/lib/utils/format'
import { useRealizedIpos } from '@/hooks/queries/usePortfolioQueries'

export function RealizedIpoList() {
  const { data: items } = useRealizedIpos()

  return (
    <section className="px-4 pt-6">
      <div className="mb-3">
        <span className="text-sm font-bold text-gray-900">• 실현 완료된 공모 청약</span>
      </div>

      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <Link key={item.ipoId} href={`/ipo/${item.ipoId}`} className="block rounded-2xl bg-white p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-gray-900">{item.companyName}</p>
                <p className="mt-0.5 text-xs text-gray-400">
                  실현 수익금{' '}
                  <span className={item.realizedProfit >= 0 ? 'text-red-500' : 'text-blue-500'}>
                    {item.realizedProfit >= 0 ? '+' : ''}{formatAmount(item.realizedProfit)}
                  </span>
                </p>
              </div>
              <span
                className={`text-lg font-bold ${
                  item.profitRate >= 0 ? 'text-red-500' : 'text-blue-500'
                }`}
              >
                {item.profitRate >= 0 ? '+' : ''}{item.profitRate}%
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <DetailItem label="공모가" value={formatAmount(item.offeringPrice)} />
              <DetailItem label="매도가" value={formatAmount(item.sellingPrice)} />
              <DetailItem label="배정" value={`${item.allocationQuantity}주`} />
            </div>
          </Link>
        ))}

        {items.length === 0 && (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-400">
            실현 완료된 공모 청약이 없습니다.
          </div>
        )}
      </div>
    </section>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  )
}
