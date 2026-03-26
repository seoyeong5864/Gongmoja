import { apiClient } from '@/lib/api-client'
import type { PortfolioReport, OwnedIpo, RealizedIpo, MonthlyHistory } from '@/types/portfolio'
import type { SpringApiResponse } from '@/types/api'

export async function getPortfolioReport(): Promise<PortfolioReport> {
  const res = await apiClient.get<SpringApiResponse<PortfolioReport>>('/portfolio/summary')
  return res.result
}

export async function getOwnedIpos(): Promise<OwnedIpo[]> {
  const res = await apiClient.get<SpringApiResponse<{ ownedSubscriptions: OwnedIpo[] }>>('/portfolio/owned')
  return res.result.ownedSubscriptions
}

export async function getRealizedIpos(): Promise<RealizedIpo[]> {
  const res = await apiClient.get<SpringApiResponse<{ realizedSubscriptions: RealizedIpo[] }>>('/portfolio/realized')
  return res.result.realizedSubscriptions
}

export async function getMonthlyHistory(): Promise<MonthlyHistory[]> {
  const res = await apiClient.get<SpringApiResponse<{ monthlyHistory: MonthlyHistory[] }>>('/portfolio/history')
  return res.result.monthlyHistory
}
