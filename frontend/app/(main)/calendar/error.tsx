'use client'

import { useEffect } from 'react'

interface Props {
  error: Error & { digest?: string }
  reset: () => void
}

export default function CalendarError({ error, reset }: Props) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 px-4">
      <p className="text-center text-sm text-gray-500">
        일정을 불러오는 중 문제가 발생했습니다.
      </p>
      <button
        onClick={reset}
        className="rounded-full bg-blue-500 px-6 py-2 text-sm font-medium text-white"
      >
        다시 시도
      </button>
    </div>
  )
}
