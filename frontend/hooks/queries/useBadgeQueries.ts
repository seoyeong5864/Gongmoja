'use client'

import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import { badgeKeys } from '@/lib/query-keys'
import type { BadgeItem } from '@/types/badge'
import type { SpringApiResponse } from '@/types/api'

export function useBadges() {
  return useSuspenseQuery({
    queryKey: badgeKeys.list(),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<BadgeItem[]>>('/users/badges')
        .then((r) => r.result),
    staleTime: 1000 * 60 * 5,
  })
}

export function useToggleBadge() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (badgeId: number) =>
      apiBrowser.patch<SpringApiResponse<null>>(`/users/badges/${badgeId}/active`, {}),
    onMutate: async (badgeId) => {
      await queryClient.cancelQueries({ queryKey: badgeKeys.list() })
      const previous = queryClient.getQueryData<BadgeItem[]>(badgeKeys.list())
      queryClient.setQueryData<BadgeItem[]>(badgeKeys.list(), (old) =>
        old?.map((b) =>
          b.badgeId === badgeId
            ? { ...b, isActive: !b.isActive }
            : { ...b, isActive: false },
        ),
      )
      return { previous }
    },
    onError: (_err, _badgeId, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(badgeKeys.list(), ctx.previous)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: badgeKeys.list() })
    },
  })
}
