import { apiClient } from '@/lib/api-client'
import type { SpringApiResponse } from '@/types/api'

export async function updateNickname(nickname: string): Promise<void> {
  await apiClient.patch<SpringApiResponse<null>>('/members/nickname', { nickname })
}
