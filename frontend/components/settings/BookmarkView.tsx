'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Star, Bookmark } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useBookmarks, useToggleBookmark } from '@/hooks/queries/useBookmarkQueries'
import type { IpoItem } from '@/types/ipo'

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-'
  return dateStr.slice(0, 10).replace(/-/g, '.')
}

function BookmarkCard({ item, onRemove }: { item: IpoItem; onRemove: (id: number) => void }) {
  const priceText =
    item.finalPrice != null
      ? `${item.finalPrice.toLocaleString('ko-KR')}원`
      : `${item.hopePriceMin.toLocaleString('ko-KR')} ~ ${item.hopePriceMax.toLocaleString('ko-KR')}원`
  const priceLabel = item.finalPrice != null ? '확정공모가' : '희망공모가'

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/ipo/${item.ipoId}`} className="flex-1">
          <p className="text-base font-bold text-slate-900">{item.companyName}</p>
          <div className="mt-2 flex flex-col gap-1">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">{priceLabel}</span>
              <span className="font-medium text-gray-800">{priceText}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-400">청약일</span>
              <span className="text-gray-800">
                {formatDate(item.subStartDate)} ~ {formatDate(item.subEndDate)}
              </span>
            </div>
            {item.listingDate && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">상장일</span>
                <span className="text-gray-800">{formatDate(item.listingDate)}</span>
              </div>
            )}
            {item.minMarginAmt > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">최소 청약금</span>
                <span className="font-medium text-gray-800">
                  약 {item.minMarginAmt.toLocaleString('ko-KR')}원
                </span>
              </div>
            )}
          </div>
        </Link>

        <button
          onClick={() => onRemove(item.ipoId)}
          className="mt-0.5 shrink-0 p-1"
        >
          <Star className="size-5 fill-yellow-400 text-yellow-400 transition-colors" />
        </button>
      </div>
    </div>
  )
}

export function BookmarkView() {
  const router = useRouter()
  const { data: bookmarks } = useBookmarks()
  const { mutate: toggleBookmark } = useToggleBookmark()

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex shrink-0 items-center bg-white px-4 py-3">
        <button
          onClick={() => router.back()}
          className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <ChevronLeft className="size-5 text-gray-700" />
        </button>
        <h1 className="flex-1 text-center text-base font-bold text-gray-900">북마크 관리</h1>
        <div className="size-8" />
      </header>

      <main className="scrollbar-hide flex-1 overflow-y-auto bg-gray-50">
        <div className="flex flex-col gap-3 p-4">
          {bookmarks.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-12 text-center shadow-sm">
              <div className="flex size-14 items-center justify-center rounded-full bg-gray-100">
                <Bookmark className="size-6 text-gray-400" />
              </div>
              <p className="text-sm font-medium text-gray-500">북마크한 공모주가 없습니다.</p>
              <Link
                href="/"
                className="mt-1 rounded-xl bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
              >
                공모주 둘러보기
              </Link>
            </div>
          ) : (
            <>
              <p className="px-1 text-xs text-gray-400">총 {bookmarks.length}개의 공모주를 북마크했어요</p>
              {bookmarks.map((item) => (
                <BookmarkCard
                  key={item.ipoId}
                  item={item}
                  onRemove={(id) => toggleBookmark(id)}
                />
              ))}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
