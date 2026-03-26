'use client'

import Link from 'next/link'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function IpoLoginPromptCard() {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-col items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-full bg-gray-100">
          <Lock className="size-5 text-gray-400" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-slate-900">로그인하고 더 많은 정보를 확인하세요</p>
          <p className="mt-1 text-xs text-gray-400">나만의 포트폴리오와 맞춤 알림을 받아보세요.</p>
        </div>
        <Link href="/login" className="w-full">
          <Button className="w-full bg-blue-500 hover:bg-blue-600">로그인 / 회원가입</Button>
        </Link>
      </div>
    </div>
  )
}
