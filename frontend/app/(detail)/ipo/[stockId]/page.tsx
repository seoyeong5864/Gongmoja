import { cookies } from 'next/headers'
import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { getQueryClient } from '@/lib/get-query-client'
import { ipoKeys } from '@/lib/query-keys'
import { getIpoDetailHeader, getIpoOverview, getIpoAnalysis, getIpoNews } from '@/lib/api/ipo'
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
  const ipoId = parseInt(stockId, 10)

  const cookieStore = await cookies()
  const isLoggedIn =
    process.env.NODE_ENV === 'development' ? true : !!cookieStore.get('SESSION_TOKEN')?.value

  const queryClient = getQueryClient()
  await Promise.all([
    queryClient.prefetchQuery({ queryKey: ipoKeys.header(ipoId), queryFn: () => getIpoDetailHeader(ipoId) }),
    queryClient.prefetchQuery({ queryKey: ipoKeys.overview(ipoId), queryFn: () => getIpoOverview(ipoId) }),
    queryClient.prefetchQuery({ queryKey: ipoKeys.analysis(ipoId), queryFn: () => getIpoAnalysis(ipoId) }),
    queryClient.prefetchQuery({ queryKey: ipoKeys.news(ipoId), queryFn: () => getIpoNews(ipoId) }),
  ])

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <IpoDetailView stockId={stockId} isLoggedIn={isLoggedIn} defaultTab={tab} />
    </HydrationBoundary>
  )
}
