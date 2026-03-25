'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import { portfolioKeys } from '@/lib/query-keys'
import type { PortfolioReport, OwnedIpo, RealizedIpo, MonthlyHistory } from '@/types/portfolio'
import type { SpringApiResponse } from '@/types/api'

export function usePortfolioReport() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.report(),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<PortfolioReport>>('/portfolio/summary')
        .then((r) => r.result),
    staleTime: 1000 * 60 * 60 * 24 * 7,
  })
}

export function useOwnedIpos() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.owned(),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<{ ownedSubscriptions: OwnedIpo[] }>>('/portfolio/owned')
        .then((r) => r.result.ownedSubscriptions),
    staleTime: 1000 * 60 * 5,
  })
}

export function useRealizedIpos() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.realized(),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<{ realizedSubscriptions: RealizedIpo[] }>>('/portfolio/realized')
        .then((r) => r.result.realizedSubscriptions),
    staleTime: 1000 * 60 * 5,
  })
}

export function useMonthlyHistory() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.history(),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<{ monthlyHistory: MonthlyHistory[] }>>('/portfolio/history')
        .then((r) => r.result.monthlyHistory),
    staleTime: 1000 * 60 * 60,
  })
}
