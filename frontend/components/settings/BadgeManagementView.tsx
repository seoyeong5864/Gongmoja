'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Info, Zap, Award, Gem, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Badge {
  id: string
  name: string
  description: string
  obtained: boolean
  date?: string
  isRepresentative?: boolean
  progress?: { current: number; total: number }
  icon: React.ElementType
  iconBg: string
  iconColor: string
}

const BADGES: Badge[] = [
  {
    id: 'speed-seller',
    name: '빛의 속도 매도자',
    description: '상장 직후 1분 이내 매도 이력 보유',
    obtained: true,
    date: '최근 달성: 2023.10.15',
    isRepresentative: true,
    icon: Zap,
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-500',
  },
  {
    id: 'top-profit',
    name: '수익률 상위 1%',
    description: '연간 누적 수익률 상위 1% 달성',
    obtained: true,
    date: '달성일: 2023.09.20',
    isRepresentative: false,
    icon: Award,
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-500',
  },
  {
    id: 'pro-subscriber',
    name: '프로 청약러',
    description: '연간 청약 참여 50회 이상',
    obtained: false,
    progress: { current: 42, total: 50 },
    icon: Gem,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-400',
  },
  {
    id: 'subscription-cert',
    name: '청약 완료 인증',
    description: 'LG에너지솔루션 청약 참여 인증',
    obtained: true,
    date: '인증일: 2022.01.27',
    isRepresentative: false,
    icon: ShieldCheck,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
  },
]

interface ToggleProps {
  checked: boolean
  disabled?: boolean
  onChange: () => void
}

function Toggle({ checked, disabled = false, onChange }: ToggleProps) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      className={cn(
        'relative flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200',
        checked ? 'bg-blue-500' : 'bg-gray-300',
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      <span
        className={cn(
          'absolute size-5 rounded-full bg-white shadow-sm transition-transform duration-200',
          checked ? 'translate-x-6' : 'translate-x-1',
        )}
      />
    </button>
  )
}

export function BadgeManagementView() {
  const router = useRouter()
  const [activeBadge, setActiveBadge] = useState<string | null>('speed-seller')

  const toggleBadge = (id: string, obtained: boolean) => {
    if (!obtained) return
    setActiveBadge((prev) => (prev === id ? null : id))
  }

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
        <h1 className="flex-1 text-center text-base font-bold text-gray-900">인증 뱃지 관리</h1>
        <div className="size-8" />
      </header>

      {/* 스크롤 콘텐츠 */}
      <main className="scrollbar-hide flex-1 overflow-y-auto bg-gray-50">
        <div className="flex flex-col gap-3 p-4">

          {/* 안내 배너 */}
          <div className="flex gap-3 rounded-2xl bg-blue-50 px-4 py-3.5">
            <Info className="mt-0.5 size-4 shrink-0 text-blue-500" />
            <div>
              <p className="text-sm font-semibold text-blue-600">나만의 투자 성과를 뽐내보세요!</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                활성화된 뱃지는 커뮤니티 활동 시 닉네임 옆에 표시됩니다.
              </p>
            </div>
          </div>

          {/* 뱃지 카드 목록 */}
          {BADGES.map((badge) => {
            const isEnabled = activeBadge === badge.id
            const progress = badge.progress
            const progressPct = progress
              ? Math.round((progress.current / progress.total) * 100)
              : 0

            return (
              <div key={badge.id} className="rounded-2xl bg-white p-4 shadow-sm">
                {/* 뱃지 헤더 */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {/* 아이콘 */}
                    <div
                      className={cn(
                        'flex size-12 items-center justify-center rounded-full',
                        badge.obtained ? badge.iconBg : 'bg-gray-100',
                      )}
                    >
                      <badge.icon
                        className={cn(
                          'size-6',
                          badge.obtained ? badge.iconColor : 'text-gray-400',
                        )}
                      />
                    </div>

                    {/* 이름 + 획득 상태 */}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-gray-900">{badge.name}</span>
                        {badge.obtained ? (
                          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                            획득 완료
                          </span>
                        ) : (
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
                            미획득
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500">{badge.description}</p>
                    </div>
                  </div>

                  {/* 토글 */}
                  <Toggle
                    checked={isEnabled}
                    disabled={!badge.obtained}
                    onChange={() => toggleBadge(badge.id, badge.obtained)}
                  />
                </div>

                {/* 진행률 바 (미획득 뱃지) */}
                {progress && (
                  <div className="mt-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-blue-500 transition-all"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-end">
                      <span className="text-xs font-medium text-blue-500">
                        {progress.current} / {progress.total}
                      </span>
                    </div>
                  </div>
                )}

                {/* 달성일 / 대표 뱃지 */}
                {badge.date && (
                  <div className="mt-3 border-t border-gray-100 pt-2.5">
                    <span className="text-xs text-gray-400">{badge.date}</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
