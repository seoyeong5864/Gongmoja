'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import type { PortfolioReport } from '@/types/portfolio'

export const portfolioKeys = {
  all: ['portfolio'] as const,
  report: () => [...portfolioKeys.all, 'report'] as const,
}

export function usePortfolioReport() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.report(),
    queryFn: () => apiBrowser.get<PortfolioReport>('/portfolio/report'),
    staleTime: 1000 * 60 * 60 * 24 * 7, // 1주
  })
}
