'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import type {
  PortfolioReport,
  PortfolioSummary,
  OwnedIpo,
  RealizedIpo,
  MonthlyHistory,
} from '@/types/portfolio'
import type { SpringApiResponse } from '@/types/api'

export const portfolioKeys = {
  all: ['portfolio'] as const,
  report: () => [...portfolioKeys.all, 'report'] as const,
  summary: () => [...portfolioKeys.all, 'summary'] as const,
  owned: () => [...portfolioKeys.all, 'owned'] as const,
  realized: () => [...portfolioKeys.all, 'realized'] as const,
  history: () => [...portfolioKeys.all, 'history'] as const,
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

export function usePortfolioSummary() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.summary(),
    queryFn: async () => {
      const res =
        await apiBrowser.get<SpringApiResponse<PortfolioSummary>>('/api/portfolio/summery')
      return res.result
    },
    staleTime: 1000 * 60 * 5,
  })
}

export function useOwnedIpos() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.owned(),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<OwnedIpo[]>>('/api/portfolio/owned')
      return res.result
    },
    staleTime: 1000 * 60 * 5,
  })
}

export function useRealizedIpos() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.realized(),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<RealizedIpo[]>>('/api/portfolio/realized')
      return res.result
    },
    staleTime: 1000 * 60 * 5,
  })
}

export function useMonthlyHistory() {
  return useSuspenseQuery({
    queryKey: portfolioKeys.history(),
    queryFn: async () => {
      const res =
        await apiBrowser.get<SpringApiResponse<MonthlyHistory[]>>('/api/portfolio/hostory')
      return res.result
    },
    staleTime: 1000 * 60 * 60, // 1시간
  })
}
