import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { getQueryClient } from '@/lib/get-query-client'
import { badgeKeys } from '@/lib/query-keys'
import { getBadges } from '@/lib/api/badge'
import { BadgeManagementView } from '@/components/settings/BadgeManagementView'

export default async function BadgesPage() {
  const cookieStore = await cookies()
  const isLoggedIn = !!cookieStore.get('SESSION_TOKEN')?.value
  if (!isLoggedIn) redirect('/login')

  const queryClient = getQueryClient()
  await queryClient.prefetchQuery({ queryKey: badgeKeys.list(), queryFn: getBadges })

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense>
        <BadgeManagementView />
      </Suspense>
    </HydrationBoundary>
  )
}
