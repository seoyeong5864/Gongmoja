import { Bell, CalendarDays, Search } from 'lucide-react'

export function Header() {
  return (
    <header className="flex shrink-0 items-center justify-between bg-white px-4 py-3">
      <div className="flex items-center gap-2">
        <CalendarDays className="size-5 text-blue-500" />
        <span className="text-base font-bold">공모주 일정</span>
      </div>
      <div className="flex items-center gap-3">
        <Search className="size-5 text-gray-500" />
        <Bell className="size-5 text-gray-500" />
      </div>
    </header>
  )
}
