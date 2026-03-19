'use client'

import { useEffect, useState } from 'react'

export function MswProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') {
      setReady(true)
      return
    }

    import('@/lib/msw/browser')
      .then(({ worker }) =>
        worker.start({
          onUnhandledRequest: 'bypass', // MSW에 없는 요청은 그냥 통과
        }),
      )
      .then(() => setReady(true))
  }, [])

  if (!ready) return null
  return <>{children}</>
}
