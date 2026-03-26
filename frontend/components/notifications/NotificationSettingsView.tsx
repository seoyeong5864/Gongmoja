'use client'

import { useRouter } from 'next/navigation'
import { ChevronLeft, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  useNotificationSettings,
  useUpdateNotificationSettings,
} from '@/hooks/queries/useNotificationQueries'
import type { NotificationSettings } from '@/types/notification'

type AlarmTarget = 'all' | 'bookmarked'

interface ToggleProps {
  checked: boolean
  onChange: () => void
  disabled?: boolean
}

function Toggle({ checked, onChange, disabled }: ToggleProps) {
  return (
    <button
      onClick={onChange}
      disabled={disabled}
      className={cn(
        'relative flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200',
        checked ? 'bg-blue-500' : 'bg-gray-300',
        disabled && 'opacity-50',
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

function getAlarmTarget(settings: NotificationSettings): AlarmTarget {
  return settings.ipoAll ? 'all' : 'bookmarked'
}

export function NotificationSettingsView() {
  const router = useRouter()
  const { data: settings } = useNotificationSettings()
  const { mutate: updateSettings, isPending } = useUpdateNotificationSettings()

  const alarmTarget = getAlarmTarget(settings)

  const handleAlarmTargetChange = (target: AlarmTarget) => {
    const { updatedAt: _, ...rest } = settings
    if (target === 'all') {
      updateSettings({ ...rest, ipoAll: true, ipoWatchlist: false })
    } else {
      updateSettings({ ...rest, ipoAll: false, ipoWatchlist: true })
    }
  }

  const handleToggle = (key: keyof Omit<NotificationSettings, 'updatedAt' | 'ipoAll' | 'ipoWatchlist'>) => {
    const { updatedAt: _, ...rest } = settings
    updateSettings({ ...rest, [key]: !settings[key] })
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
        <h1 className="flex-1 text-center text-base font-bold text-gray-900">알림 설정</h1>
        <div className="size-8" />
      </header>

      {/* 스크롤 콘텐츠 */}
      <main className="scrollbar-hide flex-1 overflow-y-auto bg-gray-50">
        <div className="flex flex-col gap-3 p-4">

          {/* 알림 대상 선택 */}
          <section>
            <p className="mb-2.5 text-xs font-medium text-gray-500">알림 대상 선택</p>
            <div className="flex flex-col gap-2">
              {/* 전체 공모주 알림 */}
              <button
                onClick={() => handleAlarmTargetChange('all')}
                disabled={isPending}
                className={cn(
                  'flex w-full items-start justify-between rounded-xl border-2 bg-white p-4 text-left transition-colors',
                  alarmTarget === 'all' ? 'border-blue-500' : 'border-gray-200',
                )}
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900">전체 공모주 알림</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    모든 신규 상장 소식을 놓치지 않고 받아보세요
                  </p>
                </div>
                <div
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                    alarmTarget === 'all'
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300 bg-white',
                  )}
                >
                  {alarmTarget === 'all' && (
                    <Check className="size-3 text-white" strokeWidth={3} />
                  )}
                </div>
              </button>

              {/* 북마크한 공모주 알림 */}
              <button
                onClick={() => handleAlarmTargetChange('bookmarked')}
                disabled={isPending}
                className={cn(
                  'flex w-full items-start justify-between rounded-xl border-2 bg-white p-4 text-left transition-colors',
                  alarmTarget === 'bookmarked' ? 'border-blue-500' : 'border-gray-200',
                )}
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900">북마크한 공모주 알림</p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    관심 등록한 공모주에 대해서만 알림을 받습니다
                  </p>
                </div>
                <div
                  className={cn(
                    'flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                    alarmTarget === 'bookmarked'
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300 bg-white',
                  )}
                >
                  {alarmTarget === 'bookmarked' && (
                    <Check className="size-3 text-white" strokeWidth={3} />
                  )}
                </div>
              </button>
            </div>
          </section>

          {/* 상세 알림 설정 */}
          <section className="rounded-2xl bg-white shadow-sm">
            <p className="px-4 pt-4 text-xs font-medium text-gray-500">상세 알림 설정</p>
            <div className="flex flex-col">
              <div className="flex items-center justify-between px-4 py-3.5">
                <span className="text-sm font-medium text-gray-900">청약 당일 알림</span>
                <Toggle
                  checked={settings.ipoSubscriptionDay}
                  onChange={() => handleToggle('ipoSubscriptionDay')}
                  disabled={isPending}
                />
              </div>
              <div className="mx-4 h-px bg-gray-100" />
              <div className="flex items-center justify-between px-4 py-3.5">
                <span className="text-sm font-medium text-gray-900">상장 전날 알림</span>
                <Toggle
                  checked={settings.ipoListingDayBefore}
                  onChange={() => handleToggle('ipoListingDayBefore')}
                  disabled={isPending}
                />
              </div>
              <div className="mx-4 h-px bg-gray-100" />
              <div className="flex items-center justify-between px-4 py-3.5">
                <span className="text-sm font-medium text-gray-900">상장일 30분 전 알림</span>
                <Toggle
                  checked={settings.ipoListing30minBefore}
                  onChange={() => handleToggle('ipoListing30minBefore')}
                  disabled={isPending}
                />
              </div>
            </div>
          </section>

          {/* 커뮤니티 알림 */}
          <section className="rounded-2xl bg-white shadow-sm">
            <p className="px-4 pt-4 text-xs font-medium text-gray-500">커뮤니티 알림</p>
            <div className="flex flex-col">
              <div className="flex items-start justify-between px-4 py-3.5">
                <div>
                  <p className="text-sm font-medium text-gray-900">커뮤니티 댓글 알림</p>
                  <p className="mt-0.5 text-xs text-gray-500">내 게시글에 달린 댓글을 알려드려요</p>
                </div>
                <Toggle
                  checked={settings.comment}
                  onChange={() => handleToggle('comment')}
                  disabled={isPending}
                />
              </div>
              <div className="mx-4 h-px bg-gray-100" />
              <div className="flex items-start justify-between px-4 py-3.5">
                <div>
                  <p className="text-sm font-medium text-gray-900">멘션 알림</p>
                  <p className="mt-0.5 text-xs text-gray-500">내 댓글의 멘션 소식을 알려드려요</p>
                </div>
                <Toggle
                  checked={settings.mention}
                  onChange={() => handleToggle('mention')}
                  disabled={isPending}
                />
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  )
}
