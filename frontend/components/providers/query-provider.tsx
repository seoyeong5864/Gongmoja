'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState } from 'react'
import { getQueryClient } from '@/lib/get-query-client'

export function QueryProvider({ children }: { children: React.ReactNode }) {
  // getQueryClient()를 사용해야 서버 컴포넌트의 prefetch 인스턴스와 공유됨
  const [queryClient] = useState(getQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
