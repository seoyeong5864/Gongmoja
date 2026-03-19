import { Skeleton } from '@/components/ui/skeleton'

export default function HomeLoading() {
  return (
    <div className="flex flex-col gap-2 pb-4">
      {/* ── MyPortfolio 섹션 (px-4 pt-4) ── */}
      <section className="px-4 pt-4">
        {/* "전체 성과" 타이틀 */}
        <Skeleton className="mb-3 h-4 w-14" />

        <div className="flex flex-col gap-2">
          {/* 총 수익 카드 (blue card) */}
          <div className="flex flex-col gap-1 rounded-2xl bg-gray-200 p-4">
            <Skeleton className="h-3 w-12 bg-gray-300" />
            <Skeleton className="mt-1 h-9 w-40 bg-gray-300" />
          </div>

          {/* 3개 통계 박스 */}
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-1 rounded-2xl bg-white p-3">
                <Skeleton className="h-3 w-12" />
                <Skeleton className="mt-1 h-4 w-10" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── IpoCardList 섹션 (px-4 pt-4) ── */}
      <section className="flex flex-col gap-4 px-4 pt-4">
        {/* 청약 D-Day 카드 (오렌지 테두리) */}
        <div className="rounded-2xl border-2 border-gray-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="mb-4 h-7 w-36" />
          <div className="flex flex-col gap-3">
            <div className="flex justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-24" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          <div className="mt-4">
            <Skeleton className="mb-2 h-3 w-20" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="mt-4 h-10 w-full rounded-lg" />
        </div>

        {/* 필터 탭 */}
        <div className="flex gap-2">
          {['전체', '청약', '상장', '환불'].map((label) => (
            <Skeleton key={label} className="h-8 w-14 rounded-full" />
          ))}
        </div>

        {/* "이번주 일정 N건" 헤더 */}
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-14" />
        </div>

        {/* 일반 카드 목록 */}
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-4 w-12" />
            </div>
            <Skeleton className="mb-3 h-6 w-32" />
            <div className="flex flex-col gap-2">
              <div className="flex justify-between">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="flex justify-between">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
            <div className="mt-3 flex justify-between border-t pt-3">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-12" />
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
