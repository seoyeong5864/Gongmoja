'use client'

import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import { ipoKeys } from '@/lib/query-keys'
import type { IpoItem, IpoScheduleResult } from '@/types/ipo'
import type { SpringApiResponse } from '@/types/api'

export { ipoKeys }

export function useWeeklyIpo() {
  return useSuspenseQuery({
    queryKey: ipoKeys.weekly(),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<IpoScheduleResult>>('/ipo/schedule/weekly')
      const { today, ipoDatas } = res.result
      return { items: ipoDatas, today: today.slice(0, 10) }
    },
    staleTime: 1000 * 60 * 60 * 24,
  })
}

type IpoQueryData = { items: IpoItem[]; today: string }

export function useToggleBookmark() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (ipoId: number) => {
      const res = await apiBrowser.post<SpringApiResponse<{ bookmarked: boolean }>>(
        `/bookmarks/${ipoId}`,
        {}
      )
      return res.result
    },
    onMutate: async (ipoId: number) => {
      await queryClient.cancelQueries({ queryKey: ipoKeys.all })

      const snapshots = queryClient.getQueriesData<IpoQueryData>({ queryKey: ipoKeys.all })

      for (const [key] of snapshots) {
        queryClient.setQueryData(key, (old: IpoQueryData | undefined) => {
          if (!old) return old
          return {
            ...old,
            items: old.items.map((item) =>
              item.ipoId === ipoId ? { ...item, bookmarked: !item.bookmarked } : item
            ),
          }
        })
      }

      return { snapshots }
    },
    onError: (_err, _ipoId, context) => {
      for (const [key, data] of context?.snapshots ?? []) {
        queryClient.setQueryData(key, data)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ipoKeys.all })
    },
  })
}

export function useMonthlyIpo(year: number, month: number) {
  return useSuspenseQuery({
    queryKey: ipoKeys.monthly(year, month),
    queryFn: async () => {
      const res = await apiBrowser.get<SpringApiResponse<IpoScheduleResult>>(
        `/ipo/schedule/monthly?year=${year}&month=${month}`
      )
      const { today, ipoDatas } = res.result
      return { items: ipoDatas, today: today.slice(0, 10) }
    },
    staleTime: 1000 * 60 * 5,
    placeholderData: keepPreviousData,
  })
}
