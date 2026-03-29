import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'
import { BookmarkView } from '@/components/settings/BookmarkView'

export default async function BookmarksPage() {
  const cookieStore = await cookies()
  const isLoggedIn = !!cookieStore.get('SESSION_TOKEN')?.value
  if (!isLoggedIn) redirect('/login')

  return (
    <Suspense>
      <BookmarkView />
    </Suspense>
  )
}
