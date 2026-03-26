import Image from 'next/image'
import Link from 'next/link'
import { Bell } from 'lucide-react'
import { NotificationBell } from '@/components/layout/NotificationBell'

interface Props {
  isLoggedIn: boolean
}

export function Header({ isLoggedIn }: Props) {
  return (
    <header className="flex shrink-0 items-center justify-between bg-white px-4 py-2">
      <div className="flex items-center gap-2">
        <Image
          src="/icons/icon-192x192.png"
          alt="로고"
          width={36}
          height={36}
          className="rounded-xl"
        />
        <span className="text-base font-bold text-gray-900">공모자</span>
      </div>
      {isLoggedIn ? (
        <NotificationBell />
      ) : (
        <Link href="/notifications">
          <Bell className="size-5 text-gray-500" />
        </Link>
      )}
    </header>
  )
}
