import { apiClient } from '@/lib/api-client'
import type { IpoItem, IpoScheduleResult, IpoDetailHeader, IpoOverview, IpoAnalysis } from '@/types/ipo'
import type { NewsItem } from '@/types/news'
import type { SpringApiResponse } from '@/types/api'

export async function getWeeklyIpo(): Promise<{ items: IpoItem[]; today: string }> {
  const res = await apiClient.get<SpringApiResponse<IpoScheduleResult>>('/ipo/schedule/weekly')
  const { today, ipoDatas } = res.result
  return { items: ipoDatas, today: today.slice(0, 10) }
}

export async function getMonthlyIpo(
  year: number,
  month: number,
): Promise<{ items: IpoItem[]; today: string }> {
  const res = await apiClient.get<SpringApiResponse<IpoScheduleResult>>(
    `/ipo/schedule/monthly?year=${year}&month=${month}`,
  )
  const { today, ipoDatas } = res.result
  return { items: ipoDatas, today: today.slice(0, 10) }
}

export async function getIpoDetailHeader(ipoId: number): Promise<IpoDetailHeader> {
  const res = await apiClient.get<SpringApiResponse<IpoDetailHeader>>(`/ipo/${ipoId}`)
  return res.result
}

export async function getIpoOverview(ipoId: number): Promise<IpoOverview> {
  const res = await apiClient.get<SpringApiResponse<IpoOverview>>(`/ipo/${ipoId}/info`)
  return res.result
}

export async function getIpoAnalysis(ipoId: number): Promise<IpoAnalysis> {
  const res = await apiClient.get<SpringApiResponse<IpoAnalysis>>(`/ipo/${ipoId}/analysis`)
  return res.result
}

export async function getIpoNews(ipoId: number): Promise<NewsItem[]> {
  const res = await apiClient.get<SpringApiResponse<NewsItem[]>>(`/ipo/${ipoId}/news`)
  return res.result
}
