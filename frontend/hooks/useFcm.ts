'use client'

import { useEffect } from 'react'
import { getFirebaseMessaging, getToken, onMessage } from '@/lib/firebase'
import { apiBrowser } from '@/lib/api-client-browser'
import type { SpringApiResponse } from '@/types/api'

const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY

async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null
  try {
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js')
    return registration
  } catch {
    return null
  }
}

async function requestPermissionAndGetToken(): Promise<string | null> {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return null

  const messaging = getFirebaseMessaging()
  if (!messaging) return null

  const swRegistration = await registerServiceWorker()
  if (!swRegistration) return null

  try {
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: swRegistration,
    })
    return token
  } catch {
    return null
  }
}

export function useFcm() {
  useEffect(() => {
    requestPermissionAndGetToken().then((token) => {
      if (token) {
        apiBrowser
          .post<SpringApiResponse<null>>('/notifications/fcm-token', { token })
          .catch(() => null)
      }
    })

    const messaging = getFirebaseMessaging()
    if (!messaging) return

    const unsubscribe = onMessage(messaging, (payload) => {
      const title = payload.notification?.title ?? '알림'
      const body = payload.notification?.body ?? ''
      if (Notification.permission === 'granted') {
        new Notification(title, {
          body,
          icon: '/icons/icon-192x192.png',
        })
      }
    })

    return unsubscribe
  }, [])
}
