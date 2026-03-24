import { apiClient } from '@/lib/api-client'
import type { PortfolioReport } from '@/types/portfolio'
import type { SpringApiResponse } from '@/types/api'

export async function getPortfolioReport(): Promise<PortfolioReport> {
  const res = await apiClient.get<SpringApiResponse<PortfolioReport>>('/api/portfolio/summery')
  return res.result
}
