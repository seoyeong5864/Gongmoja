'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import type { PortfolioReport } from '@/types/portfolio'
import type { SpringApiResponse } from '@/types/api'

export const portfolioKeys = {
  all: ['portfolio'] as const,
  report: () => [...portfolioKeys.all, 'report'] as const,
}

export function usePortfolioReport() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.report(),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<PortfolioReport>>('/api/portfolio/summery')
      return res.result
    },
    staleTime: 1000 * 60 * 60 * 24 * 7, // 1주
  })
}
