'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, User } from 'lucide-react'

export function ProfileUpdateView() {
  const router = useRouter()
  const [nickname, setNickname] = useState('김투자')
  const [savedNickname, setSavedNickname] = useState('김투자')

  const handleSave = () => {
    setSavedNickname(nickname)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* 헤더 */}
      <header className="flex shrink-0 items-center bg-white px-4 py-3">
        <button
          onClick={() => router.back()}
          className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <ChevronLeft className="size-5 text-gray-700" />
        </button>
        <h1 className="flex-1 text-center text-base font-bold text-slate-900">
          나의 정보 업데이트
        </h1>
        <div className="size-8" />
      </header>

      {/* 콘텐츠 */}
      <main className="scrollbar-hide flex-1 overflow-y-auto bg-white">
        <div className="flex flex-col px-5 pt-8">

          {/* 프로필 이미지 */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-rose-100">
                <User className="size-12 text-rose-300" />
              </div>
            </div>
          </div>

          {/* 닉네임 설정 */}
          <div className="mt-8">
            <label className="mb-2 block text-sm text-slate-500">닉네임 설정</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* 작성글 / 댓글 관리 */}
          <div className="mt-8">
            <button className="flex w-full items-center justify-between py-4">
              <span className="text-sm font-medium text-slate-800">작성글 관리</span>
              <div className="flex items-center gap-0.5">
                <span className="text-sm font-semibold text-blue-500">12</span>
                <ChevronRight className="size-4 text-blue-500" />
              </div>
            </button>
            <div className="h-px bg-slate-100" />
            <button className="flex w-full items-center justify-between py-4">
              <span className="text-sm font-medium text-slate-800">댓글 관리</span>
              <div className="flex items-center gap-0.5">
                <span className="text-sm font-semibold text-blue-500">56</span>
                <ChevronRight className="size-4 text-blue-500" />
              </div>
            </button>
          </div>

          {/* 저장하기 버튼 */}
          <div className="mt-4">
            <button
              onClick={handleSave}
              className="w-full rounded-2xl bg-blue-500 py-4 text-base font-semibold text-white transition-colors hover:bg-blue-600 active:bg-blue-700"
            >
              저장하기
            </button>
            {savedNickname !== nickname && (
              <p className="mt-2 text-center text-xs text-gray-400">저장되지 않은 변경사항이 있습니다</p>
            )}
          </div>

        </div>
      </main>
    </div>
  )
}
