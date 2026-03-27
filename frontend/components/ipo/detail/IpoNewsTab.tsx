'use client'

import Image from 'next/image'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Newspaper } from 'lucide-react'
import { ipoKeys } from '@/lib/query-keys'
import { getIpoNewsBrowser } from '@/lib/api/ipo.browser'
import type { NewsItem } from '@/types/news'

function NewsCard({ item }: { item: NewsItem }) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 px-4 py-4 transition-colors active:bg-gray-50"
    >
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900">
          {item.title}
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-500">
          {item.summary}
        </p>
        <div className="mt-2 flex items-center gap-1.5">
          <span className="text-xs font-medium text-gray-400">{item.publisher}</span>
          <span className="text-xs text-gray-300">·</span>
          <span className="text-xs text-gray-400">{item.publishedDate}</span>
        </div>
      </div>
      {item.thumbnailUrl && (
        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl">
          <Image
            src={item.thumbnailUrl}
            alt={item.title}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}
    </a>
  )
}

export function IpoNewsTab({ ipoId }: { ipoId: number }) {
  const { data: news } = useSuspenseQuery({
    queryKey: ipoKeys.news(ipoId),
    queryFn: () => getIpoNewsBrowser(ipoId),
    staleTime: 1000 * 60 * 5,
  })

  if (news.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Newspaper className="size-10 text-gray-300" />
        <p className="text-sm text-gray-400">관련 뉴스가 없습니다</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col divide-y divide-gray-100 bg-white">
      {news.map((item, index) => (
        <NewsCard key={index} item={item} />
      ))}
    </div>
  )
}
