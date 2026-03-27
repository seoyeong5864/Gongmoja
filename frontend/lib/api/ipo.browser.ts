import { apiBrowser } from '@/lib/api-client-browser'
import type { IpoDetailHeader, IpoOverview, IpoAnalysis } from '@/types/ipo'
import type { NewsItem } from '@/types/news'
import type { SpringApiResponse } from '@/types/api'

export async function getIpoDetailHeaderBrowser(ipoId: number): Promise<IpoDetailHeader> {
  const res = await apiBrowser.get<SpringApiResponse<IpoDetailHeader>>(`/ipo/${ipoId}`)
  return res.result
}

export async function getIpoOverviewBrowser(ipoId: number): Promise<IpoOverview> {
  const res = await apiBrowser.get<SpringApiResponse<IpoOverview>>(`/ipo/${ipoId}/info`)
  return res.result
}

export async function getIpoAnalysisBrowser(ipoId: number): Promise<IpoAnalysis> {
  const res = await apiBrowser.get<SpringApiResponse<IpoAnalysis>>(`/ipo/${ipoId}/analysis`)
  return res.result
}

export async function getIpoNewsBrowser(ipoId: number): Promise<NewsItem[]> {
  const res = await apiBrowser.get<SpringApiResponse<NewsItem[]>>(`/ipo/${ipoId}/news`)
  return res.result
}
