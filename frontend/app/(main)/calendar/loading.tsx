import { Skeleton } from '@/components/ui/skeleton'

export default function CalendarLoading() {
  return (
    <div className="flex flex-col gap-4 px-4 py-3">
      {/* 헤더 스켈레톤 */}
      <div className="flex items-center gap-2">
        <Skeleton className="size-7 rounded-full" />
        <Skeleton className="h-5 w-24" />
        <Skeleton className="size-7 rounded-full" />
      </div>

      {/* 달력 그리드 스켈레톤 */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 42 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded" />
        ))}
      </div>

      {/* 카드 스켈레톤 */}
      <Skeleton className="h-5 w-20" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
