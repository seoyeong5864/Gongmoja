'use client'

import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiBrowser } from '@/lib/api-client-browser'
import { notificationKeys } from '@/lib/query-keys'
import type { SpringApiResponse } from '@/types/api'
import type { NotificationSettings, NotificationSettingsUpdate, NotificationItem } from '@/types/notification'

export function useNotificationSettings() {
  return useSuspenseQuery({
    queryKey: notificationKeys.settings(),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<NotificationSettings>>('/notifications/settings')
        .then((r) => r.result),
    staleTime: 1000 * 60 * 5,
  })
}

export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: NotificationSettingsUpdate) =>
      apiBrowser
        .post<SpringApiResponse<NotificationSettings>>('/notifications/settings', data)
        .then((res) => res.result),
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.settings() })

      const previousSettings = queryClient.getQueryData<NotificationSettings>(notificationKeys.settings())

      if (previousSettings) {
        queryClient.setQueryData<NotificationSettings>(notificationKeys.settings(), {
          ...previousSettings,
          ...data,
        })
      }

      return { previousSettings }
    },
    onError: (_error, _variables, context) => {
      if (context?.previousSettings) {
        queryClient.setQueryData(notificationKeys.settings(), context.previousSettings)
      }
    },
    onSuccess: (updatedSettings) => {
      queryClient.setQueryData(notificationKeys.settings(), updatedSettings)
    },
  })
}

export function useNotifications() {
  return useSuspenseQuery({
    queryKey: notificationKeys.list(),
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<NotificationItem[]>>('/notifications')
        .then((r) => r.result),
    staleTime: 1000 * 30,
  })
}

export function useUnreadCount() {
  return useSuspenseQuery({
    queryKey: [...notificationKeys.list(), 'unread'],
    queryFn: () =>
      apiBrowser
        .get<SpringApiResponse<NotificationItem[]>>('/notifications')
        .then((r) => r.result.filter((n) => !n.isRead).length),
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
  })
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (notificationId: number) =>
      apiBrowser.post<SpringApiResponse<null>>(`/notifications/${notificationId}/read`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.list() })
    },
  })
}
