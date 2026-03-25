'use client'

import { useRouter } from 'next/navigation'
import { Bell, ChevronLeft, Settings } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { useNotifications, useMarkNotificationRead } from '@/hooks/queries/useNotificationQueries'
import type { NotificationItem } from '@/types/notification'

function formatSentAt(sentAt: string): string {
  const date = new Date(sentAt)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return '방금 전'
  if (diffMin < 60) return `${diffMin}분 전`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour}시간 전`
  const diffDay = Math.floor(diffHour / 24)
  if (diffDay < 7) return `${diffDay}일 전`
  return date.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })
}

function NotificationRow({ item }: { item: NotificationItem }) {
  const { mutate: markRead } = useMarkNotificationRead()
  const router = useRouter()

  const handleClick = () => {
    if (!item.isRead) markRead(item.notificationId)
    if (item.sourceType === 'IPO' && item.sourceId) {
      router.push(`/ipo/${item.sourceId}`)
    }
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        'flex w-full items-start gap-3 px-4 py-4 text-left transition-colors',
        item.isRead ? 'bg-white' : 'bg-blue-50',
      )}
    >
      <div
        className={cn(
          'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full',
          item.isRead ? 'bg-gray-100' : 'bg-blue-100',
        )}
      >
        <Bell className={cn('size-4', item.isRead ? 'text-gray-400' : 'text-blue-500')} />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'text-sm',
            item.isRead ? 'font-normal text-gray-600' : 'font-semibold text-gray-900',
          )}
        >
          {item.title}
        </p>
        <p className="mt-0.5 text-xs text-gray-500 leading-relaxed">{item.content}</p>
        <p className="mt-1 text-xs text-gray-400">{formatSentAt(item.sentAt)}</p>
      </div>
      {!item.isRead && (
        <div className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-500" />
      )}
    </button>
  )
}

export function NotificationList() {
  const router = useRouter()
  const { data: notifications } = useNotifications()

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* 헤더 */}
      <header className="flex shrink-0 items-center bg-white px-4 py-3">
        <button
          onClick={() => router.back()}
          className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <ChevronLeft className="size-5 text-gray-700" />
        </button>
        <h1 className="flex-1 text-center text-base font-bold text-gray-900">알림</h1>
        <Link
          href="/notifications/settings"
          className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <Settings className="size-5 text-gray-700" />
        </Link>
      </header>

      {/* 알림 목록 */}
      <main className="scrollbar-hide flex-1 overflow-y-auto bg-gray-50">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 pt-24 text-center">
            <Bell className="size-12 text-gray-300" />
            <p className="text-sm text-gray-400">알림이 없습니다</p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-gray-100 bg-white">
            {notifications.map((item) => (
              <NotificationRow key={item.notificationId} item={item} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
