'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { apiBrowser } from '@/lib/api-client-browser'
import type { SpringApiResponse } from '@/types/api'

export function useUpdateNickname() {
  return useMutation({
    mutationFn: (nickname: string) =>
      apiBrowser.patch<SpringApiResponse<null>>('/members/nickname', { nickname }),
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
