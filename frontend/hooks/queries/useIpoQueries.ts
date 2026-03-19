'use client'

import { useSuspenseQuery } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import type { IpoSchedule } from '@/types/ipo'

export const ipoKeys = {
  all: ['ipo'] as const,
  weekly: () => [...ipoKeys.all, 'weekly'] as const,
  detail: (id: number) => [...ipoKeys.all, 'detail', id] as const,
}

export function useWeeklyIpo() {
  return useSuspenseQuery({
    queryKey: ipoKeys.weekly(),
    queryFn: () => apiBrowser.get<IpoSchedule[]>('/ipo/weekly'),
    staleTime: 1000 * 60 * 60 * 24, // 1일
  })
}
