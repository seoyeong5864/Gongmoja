import { apiClient } from '@/lib/api-client'
import type { PortfolioReport, OwnedIpo, RealizedIpo, MonthlyHistory } from '@/types/portfolio'
import type { SpringApiResponse } from '@/types/api'

export async function getPortfolioReport(): Promise<PortfolioReport> {
  const res = await apiClient.get<SpringApiResponse<PortfolioReport>>('/portfolio/summery')
  return res.result
}

export async function getOwnedIpos(): Promise<OwnedIpo[]> {
  const res = await apiClient.get<SpringApiResponse<OwnedIpo[]>>('/portfolio/owned')
  return res.result
}

export async function getRealizedIpos(): Promise<RealizedIpo[]> {
  const res = await apiClient.get<SpringApiResponse<RealizedIpo[]>>('/portfolio/realized')
  return res.result
}

export async function getMonthlyHistory(): Promise<MonthlyHistory[]> {
  const res = await apiClient.get<SpringApiResponse<MonthlyHistory[]>>('/portfolio/hostory')
  return res.result
}
