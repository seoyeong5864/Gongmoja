import { apiClient } from '@/lib/api-client'
import type { SpringApiResponse } from '@/types/api'
import type { NotificationItem, NotificationSettings } from '@/types/notification'

export async function getNotificationSettings(): Promise<NotificationSettings> {
  const res = await apiClient.get<SpringApiResponse<NotificationSettings>>('/notifications/settings')
  return res.result
}

export async function getNotifications(): Promise<NotificationItem[]> {
  const res = await apiClient.get<SpringApiResponse<NotificationItem[]>>('/notifications')
  return res.result
}
