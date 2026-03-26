'use client'

import { useRouter } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'

export function BackButton() {
  const router = useRouter()
  return (
    <button
      onClick={() => router.back()}
      className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
    >
      <ChevronLeft className="size-5 text-gray-700" />
    </button>
  )
}
