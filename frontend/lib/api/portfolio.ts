import { apiClient } from '@/lib/api-client'
import type { PortfolioReport } from '@/types/portfolio'

export async function getPortfolioReport(): Promise<PortfolioReport> {
  return apiClient.get<PortfolioReport>('/api/portfolio/report')
}
