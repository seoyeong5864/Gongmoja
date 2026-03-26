import Image from 'next/image'

export function PageLoading() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3">
      <Image
        src="/icons/icon-192x192.png"
        alt="로고"
        width={48}
        height={48}
        className="animate-pulse rounded-2xl"
      />
    </div>
  )
}
