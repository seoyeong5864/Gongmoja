'use client'

import { useSuspenseQuery, useQuery, keepPreviousData } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import type { IpoItem, IpoScheduleResult } from '@/types/ipo'
import type { SpringApiResponse } from '@/types/api'

/**
 * API가 currentDate를 제공하지 않으므로, today + 각 아이템 날짜 필드로 합성
 * - today가 listing/refund 날짜 → 해당 날짜
 * - today가 청약 기간 내 → today
 * - 미래 청약 → subStartDate
 */
function inferCurrentDate(item: Omit<IpoItem, 'currentDate'>, today: string): string {
  const t = today.slice(0, 10)
  if (t === item.listingDate.slice(0, 10)) return item.listingDate
  if (t === item.refundDate.slice(0, 10)) return item.refundDate
  if (item.subStartDate.slice(0, 10) <= t && t <= item.subEndDate.slice(0, 10)) return today
  return item.subStartDate
}

export const ipoKeys = {
  all: ['ipo'] as const,
  weekly: () => [...ipoKeys.all, 'weekly'] as const,
  monthly: (year: number, month: number) => [...ipoKeys.all, 'monthly', year, month] as const,
  detail: (id: number) => [...ipoKeys.all, 'detail', id] as const,
}

export function useWeeklyIpo() {
  return useSuspenseQuery({
    queryKey: ipoKeys.weekly(),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<IpoScheduleResult>>('/api/ipo/weekly')
      const { today, ipoDatas } = res.result
      return {
        items: ipoDatas.map((item) => ({
          ...item,
          currentDate: inferCurrentDate(item, today),
        })) as IpoItem[],
        today: today.slice(0, 10),
      }
    },
    staleTime: 1000 * 60 * 60 * 24,
  })
}

export function useMonthlyIpo(year: number, month: number) {
  return useQuery({
    queryKey: ipoKeys.monthly(year, month),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<IpoScheduleResult>>(
        `/api/ipo/schedule/monthly?year=${year}&month=${month}`
      )
      const { today, ipoDatas } = res.result
      return {
        // currentDate는 buildEventMap에서 캘린더 날짜별로 오버라이드됨
        items: ipoDatas.map((item) => ({
          ...item,
          currentDate: today,
        })) as IpoItem[],
        today: today.slice(0, 10),
      }
    },
    staleTime: 1000 * 60 * 5,
    placeholderData: keepPreviousData,
  })
}
