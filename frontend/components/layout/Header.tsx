'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Briefcase, CalendarDays, Search, LayoutGrid, ChartColumn, User } from 'lucide-react'

const HEADER_CONFIG = {
  '/community': {
    icon: LayoutGrid,
    title: '공모주 커뮤니티',
    showSearch: false,
  },
  '/my': {
    icon: Briefcase,
    title: '공모주 포트폴리오',
    showSearch: false,
  },
  '/portfolio': {
    icon: ChartColumn,
    title: '공모주 포트폴리오',
    showSearch: false,
  },
  '/settings': {
    icon: User,
    title: '사용자정보관리',
    showSearch: false,
  },
} as const

const DEFAULT_CONFIG = {
  icon: CalendarDays,
  title: '공모주 일정',
  showSearch: true,
}

export function Header() {
  const pathname = usePathname()
  const config = HEADER_CONFIG[pathname as keyof typeof HEADER_CONFIG] ?? DEFAULT_CONFIG
  const Icon = config.icon

  return (
    <header className="flex shrink-0 items-center justify-between bg-white px-4 py-3">
      <div className="flex items-center gap-2">
        <Icon className="size-5 text-blue-500" />
        <span className="text-base font-bold">{config.title}</span>
      </div>
      <div className="flex items-center gap-3">
        {config.showSearch && <Search className="size-5 text-gray-500" />}
        <Link href="/notifications">
          <Bell className="size-5 text-gray-500" />
        </Link>
      </div>
    </header>
  )
}
