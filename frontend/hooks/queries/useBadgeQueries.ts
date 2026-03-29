'use client'

import { useSuspenseQuery, useMutation, useQueryClient, useIsFetching } from '@tanstack/react-query'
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

export function useBadgeIsFetching() {
  return useIsFetching({ queryKey: badgeKeys.list() }) > 0
}

export function useToggleBadge() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (badgeId: number) =>
      apiBrowser.patch<SpringApiResponse<null>>(`/users/badges/${badgeId}/active`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: badgeKeys.list() })
    },
  })
}
