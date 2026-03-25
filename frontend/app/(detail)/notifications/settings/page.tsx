import { cookies } from 'next/headers'
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import Link from 'next/link'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getQueryClient } from '@/lib/get-query-client'
import { notificationKeys } from '@/lib/query-keys'
import { getNotificationSettings } from '@/lib/api/notification'
import { NotificationSettingsView } from '@/components/notifications/NotificationSettingsView'

export default async function NotificationSettingsPage() {
  const cookieStore = await cookies()
  const isLoggedIn = !!cookieStore.get('SESSION_TOKEN')?.value

  if (!isLoggedIn) {
    return (
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center bg-white px-4 py-3">
          <div className="size-8" />
          <h1 className="flex-1 text-center text-base font-bold text-gray-900">알림 설정</h1>
          <div className="size-8" />
        </header>
        <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6">
          <div className="flex size-16 items-center justify-center rounded-full bg-gray-100">
            <Lock className="size-7 text-gray-400" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-800">로그인이 필요합니다</p>
            <p className="mt-1 text-sm text-gray-400">알림 설정을 변경하려면 로그인해 주세요.</p>
          </div>
          <Link href="/login" className="w-full max-w-xs">
            <Button className="w-full bg-blue-500 hover:bg-blue-600">로그인 / 회원가입</Button>
          </Link>
        </main>
      </div>
    )
  }

  const queryClient = getQueryClient()
  await queryClient.prefetchQuery({
    queryKey: notificationKeys.settings(),
    queryFn: getNotificationSettings,
  })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense>
        <NotificationSettingsView />
      </Suspense>
    </HydrationBoundary>
  )
}
