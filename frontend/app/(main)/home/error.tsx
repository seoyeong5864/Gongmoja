'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

interface Props {
  error: Error & { digest?: string }
  reset: () => void
}

export default function HomeError({ error, reset }: Props) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="mx-auto flex max-w-lg flex-col items-center gap-4 p-4 pt-20">
      <p className="text-sm text-muted-foreground">데이터를 불러오는 중 오류가 발생했습니다.</p>
      <Button onClick={reset} variant="outline">
        다시 시도
      </Button>
    </main>
  )
}
