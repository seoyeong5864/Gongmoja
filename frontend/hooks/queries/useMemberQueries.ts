'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { apiBrowser } from '@/lib/api-client-browser'
import { memberKeys } from '@/lib/query-keys'
import type { SpringApiResponse } from '@/types/api'

export function useMemberName(enabled = true) {
  return useQuery({
    queryKey: memberKeys.name(),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<{ name: string }>>('/members/name')
        .then((r) => r.result.name),
    enabled,
    staleTime: 1000 * 60 * 5,
  })
}

export function useUpdateNickname() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (nickname: string) =>
      apiBrowser.patch<SpringApiResponse<null>>('/members/nickname', { nickname }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.name() })
    },
  })
}

export function useLogout() {
  const router = useRouter()
  return useMutation({
    mutationFn: () => apiBrowser.post<SpringApiResponse<null>>('/auth/logout', {}),
    onSuccess: () => {
      router.push('/login')
    },
  })
}
