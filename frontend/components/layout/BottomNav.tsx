'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, ChartColumn, Home, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/home', label: '홈', icon: Home },
  { href: '/schedule', label: '일정', icon: CalendarDays },
  { href: '/portfolio', label: '포트폴리오', icon: ChartColumn },
  { href: '/settings', label: '마이', icon: User },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="flex shrink-0 border-t bg-white">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href
        return (
          <Link
            key={href}
            href={href}
            className="flex flex-1 flex-col items-center gap-1 py-2"
          >
            <Icon
              className={cn('size-5', isActive ? 'text-blue-500' : 'text-gray-400')}
            />
            <span
              className={cn(
                'text-xs',
                isActive ? 'font-medium text-blue-500' : 'text-gray-400',
              )}
            >
              {label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
