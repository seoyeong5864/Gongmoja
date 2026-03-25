'use client'

import { useFcm } from '@/hooks/useFcm'

export function FcmProvider({ children }: { children: React.ReactNode }) {
  useFcm()
  return <>{children}</>
}
