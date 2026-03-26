'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { Bell } from 'lucide-react'
import { useUnreadCount } from '@/hooks/queries/useNotificationQueries'

function BellWithBadge() {
  const { data: unreadCount } = useUnreadCount()

  return (
    <Link href="/notifications" className="relative">
      <Bell className="size-5 text-gray-500" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  )
}

export function NotificationBell() {
  return (
    <Suspense
      fallback={
        <Link href="/notifications">
          <Bell className="size-5 text-gray-500" />
        </Link>
      }
    >
      <BellWithBadge />
    </Suspense>
  )
}
