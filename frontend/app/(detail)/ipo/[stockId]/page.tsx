import { cookies } from 'next/headers'
import { IpoDetailView } from '@/components/ipo/detail/IpoDetailView'

export default async function IpoDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ stockId: string }>
  searchParams: Promise<{ tab?: string }>
}) {
  const { stockId } = await params
  const { tab } = await searchParams
  const cookieStore = await cookies()
  const isLoggedIn =
    process.env.NODE_ENV === 'development'
      ? true
      : !!cookieStore.get('accessToken')?.value

  return <IpoDetailView stockId={stockId} isLoggedIn={isLoggedIn} defaultTab={tab} />
}
