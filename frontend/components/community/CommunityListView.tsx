import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CommunityStock {
  id: number
  name: string
  code: string
  market: string
  industry: string
  status: string
  statusType: 'default' | 'orange' | 'blue'
}

const MOCK_STOCKS: CommunityStock[] = [
  { id: 1, name: '코스모로보틱스', code: '439960', market: '코스닥', industry: '특수 목적용 기계 제조업', status: '청약예정', statusType: 'default' },
  { id: 2, name: '누리코고', code: '439960', market: '코스닥', industry: '특수 목적용 기계 제조업', status: '상장 D-3', statusType: 'default' },
  { id: 3, name: '유지코로지스틱', code: '439960', market: '코스닥', industry: '특수 목적용 기계 제조업', status: '청약 D-2', statusType: 'orange' },
  { id: 4, name: '참참핑의기업', code: '439960', market: '코스닥', industry: '특수 목적용 기계 제조업', status: '청약예정', statusType: 'default' },
  { id: 5, name: '뉴뉴뉴', code: '439960', market: '코스닥', industry: '특수 목적용 기계 제조업', status: '청약 D-Day', statusType: 'orange' },
  { id: 6, name: 'ㅋ쿠쿠', code: '439960', market: '코스닥', industry: '특수 목적용 기계 제조업', status: '상장 D-DAY', statusType: 'blue' },
  { id: 7, name: '유유', code: '439960', market: '코스닥', industry: '특수 목적용 기계 제조업', status: '청약예정', statusType: 'default' },
]

const STATUS_STYLES: Record<CommunityStock['statusType'], string> = {
  default: 'border border-gray-300 bg-white text-gray-500',
  orange: 'bg-orange-400 text-white',
  blue: 'bg-blue-500 text-white',
}

export function CommunityListView() {
  return (
    <div className="flex flex-col gap-3 p-4 pb-4">
      {MOCK_STOCKS.map((stock) => (
        <Link
          key={stock.id}
          href={`/ipo/${stock.id}?tab=커뮤니티`}
          className="block rounded-2xl bg-white p-4 shadow-sm transition-colors hover:bg-gray-50"
        >
          {/* 상단: 아바타 + 회사정보 + 상태배지 */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-blue-100">
                <span className="text-sm font-bold text-blue-500">
                  {stock.name.charAt(0)}
                </span>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">{stock.name}</p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="text-xs text-gray-500">{stock.code}</span>
                  <span className="rounded bg-blue-50 px-1.5 py-0.5 text-xs font-medium text-blue-500">
                    {stock.market}
                  </span>
                </div>
              </div>
            </div>

            {/* 상태 배지 */}
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-medium',
                STATUS_STYLES[stock.statusType],
              )}
            >
              {stock.status}
            </span>
          </div>

          {/* 하단: 업종 + 상세보기 */}
          <div className="mt-2.5 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              <span className="text-gray-400">업종 </span>
              <span className="font-medium text-gray-700">{stock.industry}</span>
            </p>
            <div className="flex items-center gap-0.5 text-blue-500">
              <span className="text-xs font-medium">상세보기</span>
              <ChevronRight className="size-3.5" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}
