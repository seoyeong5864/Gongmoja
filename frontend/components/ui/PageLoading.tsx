import Image from 'next/image'

export function PageLoading() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4">
      <div className="relative flex items-center justify-center">
        {/* 스피너 링 */}
        <div className="size-28 animate-spin rounded-full border-4 border-gray-200 border-t-blue-500" />
        {/* 로고 (링 중앙에 겹침) */}
        <div className="absolute">
          <Image
            src="/icons/icon-192x192.png"
            alt="로고"
            width={72}
            height={72}
            className="rounded-2xl"
          />
        </div>
      </div>
      <p className="text-base font-bold text-gray-900">공모자</p>
    </div>
  )
}
