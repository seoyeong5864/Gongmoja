import { apiClient } from '@/lib/api-client'
import type { BadgeItem } from '@/types/badge'
import type { SpringApiResponse } from '@/types/api'

export async function getBadges(): Promise<BadgeItem[]> {
  const res = await apiClient.get<SpringApiResponse<BadgeItem[]>>('/users/badges')
  return res.result
}
