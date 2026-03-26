'use client'

import Link from 'next/link'
import { User, ChevronRight, BadgeCheck, Clock, Bell, Landmark, Lock } from 'lucide-react'
import { useLogout, useMemberName } from '@/hooks/queries/useMemberQueries'

const MENU_ITEMS = [
  {
    icon: BadgeCheck,
    label: '뱃지 관리',
    sub: 'Fast Seller, High Profit, Pro Subscriber',
    href: '/settings/badges',
  },
  {
    icon: Clock,
    label: '이름 변경',
    sub: null,
    href: '/settings/profile',
  },
  {
    icon: Bell,
    label: '알림 설정',
    sub: null,
    href: '/notifications/settings',
  },
  {
    icon: Landmark,
    label: '증권사 연동',
    sub: null,
    href: '/settings/brokers',
  },
]

interface SettingsViewProps {
  isLoggedIn: boolean
}

export function SettingsView({ isLoggedIn }: SettingsViewProps) {
  const { mutate: logout, isPending } = useLogout()
  const { data: memberName } = useMemberName(isLoggedIn)
  const displayName = memberName ?? '사용자'

  if (!isLoggedIn) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="scrollbar-hide flex-1 overflow-y-auto bg-gray-50">
          <div className="flex flex-col gap-4 p-4">
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-8 text-center shadow-sm">
              <div className="flex size-14 items-center justify-center rounded-full bg-blue-50">
                <Lock className="size-6 text-blue-400" />
              </div>
              <div>
                <p className="text-base font-bold text-slate-900">로그인하면 마이페이지를 이용할 수 있어요</p>
                <p className="mt-1 text-xs text-gray-500">
                  프로필과 알림, 뱃지 같은 개인 설정을 한곳에서 관리해보세요.
                </p>
              </div>
              <Link
                href="/login"
                className="mt-1 w-full rounded-xl bg-blue-500 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-600"
              >
                로그인 / 회원가입
              </Link>
            </div>

            <div className="relative overflow-hidden rounded-2xl">
              <div className="pointer-events-none select-none blur-sm">
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-full bg-gray-200">
                      <User className="size-5 text-gray-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{displayName}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                    <span className="text-sm text-gray-500">보유 뱃지</span>
                    <span className="text-sm font-bold text-blue-500">5개</span>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 shadow-md">
                  <Lock className="size-3.5 text-gray-500" />
                  <span className="text-xs font-medium text-gray-700">
                    로그인 후 프로필 설정을 이용할 수 있어요
                  </span>
                </div>
              </div>
            </div>

            <div className="pointer-events-none select-none rounded-2xl bg-white shadow-sm blur-sm">
              {MENU_ITEMS.map((item, i) => (
                <div key={item.label}>
                  {i > 0 && <div className="mx-4 h-px bg-gray-100" />}
                  <div className="flex items-center gap-3 px-4 py-3.5">
                    <item.icon className="size-4 text-gray-400" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{item.label}</p>
                      {item.sub && <p className="text-xs text-gray-400">{item.sub}</p>}
                    </div>
                    <ChevronRight className="size-4 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <main className="scrollbar-hide flex-1 overflow-y-auto bg-gray-50">
        <div className="flex flex-col gap-4 p-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-gray-200">
                <User className="size-5 text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{displayName}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
              <span className="text-sm text-gray-500">보유 뱃지</span>
              <span className="text-sm font-bold text-blue-500">5개</span>
            </div>
          </div>

          <div className="rounded-2xl bg-white shadow-sm">
            {MENU_ITEMS.map((item, i) => (
              <div key={item.label}>
                {i > 0 && <div className="mx-4 h-px bg-gray-100" />}
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-gray-50"
                >
                  <item.icon className="size-4 text-gray-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">{item.label}</p>
                    {item.sub && <p className="mt-0.5 text-xs text-gray-400">{item.sub}</p>}
                  </div>
                  <ChevronRight className="size-4 text-gray-400" />
                </Link>
              </div>
            ))}
          </div>

          <button
            onClick={() => logout()}
            disabled={isPending}
            className="w-full rounded-xl border border-rose-400 py-3 text-sm font-semibold text-rose-500 transition-colors hover:bg-rose-50 disabled:opacity-50"
          >
            {isPending ? '로그아웃 중...' : '로그아웃'}
          </button>
        </div>
      </main>
    </div>
  )
}
