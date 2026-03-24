'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import { portfolioKeys } from '@/lib/query-keys'
import type { PortfolioReport, OwnedIpo, RealizedIpo, MonthlyHistory } from '@/types/portfolio'
import type { SpringApiResponse } from '@/types/api'

export { portfolioKeys }

export function usePortfolioReport() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.report(),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<PortfolioReport>>('/portfolio/summery')
      return res.result
    },
    staleTime: 1000 * 60 * 60 * 24 * 7, // 1주
  })
}

export function useOwnedIpos() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.owned(),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<OwnedIpo[]>>('/portfolio/owned')
      return res.result
    },
    staleTime: 1000 * 60 * 5,
  })
}

export function useRealizedIpos() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.realized(),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<RealizedIpo[]>>('/portfolio/realized')
      return res.result
    },
    staleTime: 1000 * 60 * 5,
  })
}

export function useMonthlyHistory() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.history(),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<MonthlyHistory[]>>('/portfolio/hostory')
      return res.result
    },
    staleTime: 1000 * 60 * 60, // 1시간
  })
}
