'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { User, ChevronRight, ChevronLeft, BadgeCheck, Clock, Bell, Landmark, Lock } from 'lucide-react'

const MENU_ITEMS = [
  {
    icon: BadgeCheck,
    label: '인증 뱃지 관리',
    sub: 'Fast Seller, High Profit, Pro Subscriber 등',
    href: '/settings/badges',
  },
  {
    icon: Clock,
    label: '정보 업데이트',
    sub: null,
    href: '/settings/profile',
  },
  {
    icon: Bell,
    label: '알림 내역 관리',
    sub: null,
    href: '/notifications',
  },
  {
    icon: Landmark,
    label: '연결 증권사 관리',
    sub: null,
    href: '/settings/brokers',
  },
]

interface SettingsViewProps {
  isLoggedIn: boolean
}

export function SettingsView({ isLoggedIn }: SettingsViewProps) {
  const router = useRouter()

  if (!isLoggedIn) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center bg-white px-4 py-3">
          <button
            onClick={() => router.back()}
            className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
          >
            <ChevronLeft className="size-5 text-gray-700" />
          </button>
          <h1 className="flex-1 text-center text-base font-bold text-gray-900">마이페이지</h1>
          <div className="size-8" />
        </header>
        <main className="scrollbar-hide flex-1 overflow-y-auto bg-gray-50">
          <div className="flex flex-col gap-4 p-4">

            {/* 로그인 유도 카드 */}
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-8 shadow-sm text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-blue-50">
                <Lock className="size-6 text-blue-400" />
              </div>
              <div>
                <p className="text-base font-bold text-slate-900">
                  로그인하고 더 많은 정보를 확인하세요
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  나만의 포트폴리오와 맞춤 알림을 받아보세요.
                </p>
              </div>
              <Link
                href="/login"
                className="mt-1 w-full rounded-xl bg-blue-500 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-600"
              >
                로그인 / 회원가입
              </Link>
            </div>

            {/* 흐릿한 유저카드 + 토스트 */}
            <div className="relative overflow-hidden rounded-2xl">
              <div className="pointer-events-none select-none blur-sm">
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-full bg-gray-200">
                      <User className="size-5 text-gray-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">홍길동</p>
                      <p className="text-xs text-gray-400">hong.gildong@example.com</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                    <span className="text-sm text-gray-500">관심 기업</span>
                    <span className="text-sm font-bold text-blue-500">5 건</span>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 shadow-md">
                  <Lock className="size-3.5 text-gray-500" />
                  <span className="text-xs font-medium text-gray-700">로그인이 필요한 메뉴입니다</span>
                </div>
              </div>
            </div>

            {/* 흐릿한 메뉴 */}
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
      <header className="flex shrink-0 items-center bg-white px-4 py-3">
        <button
          onClick={() => router.back()}
          className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <ChevronLeft className="size-5 text-gray-700" />
        </button>
        <h1 className="flex-1 text-center text-base font-bold text-gray-900">사용자 정보관리</h1>
        <div className="size-8" />
      </header>
      <main className="scrollbar-hide flex-1 overflow-y-auto bg-gray-50">
        <div className="flex flex-col gap-4 p-4">

          {/* 유저 프로필 카드 */}
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-gray-200">
                <User className="size-5 text-gray-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">홍길동</p>
                <p className="text-xs text-gray-400">hong.gildong@example.com</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
              <span className="text-sm text-gray-500">관심 기업</span>
              <span className="text-sm font-bold text-blue-500">5 건</span>
            </div>
          </div>

          {/* 메뉴 리스트 */}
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

          {/* 로그아웃 버튼 */}
          <button className="w-full rounded-xl border border-rose-400 py-3 text-sm font-semibold text-rose-500 transition-colors hover:bg-rose-50">
            로그아웃
          </button>
        </div>
      </main>
    </div>
  )
}
