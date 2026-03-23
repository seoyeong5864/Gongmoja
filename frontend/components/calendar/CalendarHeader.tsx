'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  year: number
  month: number
  canGoPrev: boolean
  canGoNext: boolean
  onPrev: () => void
  onNext: () => void
}

export function CalendarHeader({ year, month, canGoPrev, canGoNext, onPrev, onNext }: Props) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          disabled={!canGoPrev}
          className={cn(
            'rounded-full p-1 transition-colors',
            canGoPrev ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-300',
          )}
        >
          <ChevronLeft className="size-5" />
        </button>
        <h2 className="text-base font-bold">
          {year}년 {month}월
        </h2>
        <button
          onClick={onNext}
          disabled={!canGoNext}
          className={cn(
            'rounded-full p-1 transition-colors',
            canGoNext ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-300',
          )}
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
    </div>
  )
}
