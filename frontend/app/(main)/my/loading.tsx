import { Skeleton } from '@/components/ui/skeleton'

export default function MyLoading() {
  return (
    <div className="flex flex-col pb-4">
      {/* 요약 지표 */}
      <section className="px-4 pt-4">
        <Skeleton className="mb-1 h-3 w-14" />
        <Skeleton className="mb-3 h-4 w-20" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-24 w-full rounded-2xl" />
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

      {/* 보유 중인 공모 청약 */}
      <section className="px-4 pt-6">
        <div className="mb-3 flex items-center justify-between">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-10" />
        </div>
        <Skeleton className="h-32 w-full rounded-2xl" />
      </section>

      {/* 실현 완료된 공모 청약 */}
      <section className="px-4 pt-6">
        <div className="mb-3 flex items-center justify-between">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-10" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      </section>

      {/* 월별 참여 현황 */}
      <section className="px-4 pt-6 pb-6">
        <Skeleton className="mb-4 h-4 w-28" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </section>
    </div>
  )
}
