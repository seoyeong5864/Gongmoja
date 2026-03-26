'use client'

import { useRouter } from 'next/navigation'
import { ChevronLeft, Info, Award } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useBadges, useToggleBadge } from '@/hooks/queries/useBadgeQueries'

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
  const { data: badges } = useBadges()
  const { mutate: toggleBadge, variables: pendingBadgeId, isPending } = useToggleBadge()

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
          {badges.map((badge) => (
            <div key={badge.badgeId} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {/* 아이콘 */}
                  <div
                    className={cn(
                      'flex size-12 items-center justify-center rounded-full',
                      badge.isEarned ? 'bg-blue-100' : 'bg-gray-100',
                    )}
                  >
                    {badge.iconUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={badge.iconUrl}
                        alt={badge.name}
                        className={cn('size-7 object-contain', !badge.isEarned && 'opacity-40 grayscale')}
                      />
                    ) : (
                      <Award
                        className={cn('size-6', badge.isEarned ? 'text-blue-500' : 'text-gray-400')}
                      />
                    )}
                  </div>

                  {/* 이름 + 획득 상태 */}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-gray-900">{badge.name}</span>
                      {badge.isEarned ? (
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
                  checked={false}
                  disabled={!badge.isEarned || (isPending && pendingBadgeId === badge.badgeId)}
                  onChange={() => toggleBadge(badge.badgeId)}
                />
              </div>
            </div>
          ))}

          {badges.length === 0 && (
            <div className="rounded-2xl bg-white p-8 text-center text-sm text-gray-400">
              획득한 뱃지가 없습니다.
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
