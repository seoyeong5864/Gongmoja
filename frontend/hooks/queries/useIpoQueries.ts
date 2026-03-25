'use client'

import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import { ipoKeys } from '@/lib/query-keys'
import type { IpoItem, IpoScheduleResult } from '@/types/ipo'
import type { SpringApiResponse } from '@/types/api'

export { ipoKeys }

export function useWeeklyIpo() {
  return useSuspenseQuery({
    queryKey: ipoKeys.weekly(),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<IpoScheduleResult>>('/ipo/schedule/weekly')
        .then((r) => ({ items: r.result.ipoDatas, today: r.result.today.slice(0, 10) })),
    staleTime: 1000 * 60 * 60 * 24,
  })
}

export function useMonthlyIpo(year: number, month: number) {
  return useSuspenseQuery({
    queryKey: ipoKeys.monthly(year, month),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<IpoScheduleResult>>(
          `/ipo/schedule/monthly?year=${year}&month=${month}`,
        )
        .then((r) => ({ items: r.result.ipoDatas, today: r.result.today.slice(0, 10) })),
    staleTime: 1000 * 60 * 5,
  })
}

type IpoQueryData = { items: IpoItem[]; today: string }

export function useToggleBookmark() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ipoId: number) =>
      apiBrowser
        .post<SpringApiResponse<{ bookmarked: boolean }>>(`/bookmarks/${ipoId}`, {})
        .then((r) => r.result),
    onMutate: async (ipoId) => {
      await queryClient.cancelQueries({ queryKey: ipoKeys.all })
      const snapshots = queryClient.getQueriesData<IpoQueryData>({ queryKey: ipoKeys.all })
      for (const [key] of snapshots) {
        queryClient.setQueryData(key, (old: IpoQueryData | undefined) => {
          if (!old) return old
          return {
            ...old,
            items: old.items.map((item) =>
              item.ipoId === ipoId ? { ...item, bookmarked: !item.bookmarked } : item,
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
