'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, User } from 'lucide-react'
import { useUpdateNickname } from '@/hooks/queries/useMemberQueries'

export function ProfileUpdateView() {
  const router = useRouter()
  const [nickname, setNickname] = useState('')
  const { mutate: updateNickname, isPending, isSuccess, isError } = useUpdateNickname()

  const handleSave = () => {
    if (!nickname.trim()) return
    updateNickname(nickname.trim())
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
            <div className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-rose-100">
              <User className="size-12 text-rose-300" />
            </div>
          </div>

          {/* 닉네임 설정 */}
          <div className="mt-8">
            <label className="mb-2 block text-sm text-slate-500">닉네임 설정</label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="새로운 닉네임을 입력하세요"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* 저장하기 버튼 */}
          <div className="mt-8">
            <button
              onClick={handleSave}
              disabled={isPending || !nickname.trim()}
              className="w-full rounded-2xl bg-blue-500 py-4 text-base font-semibold text-white transition-colors hover:bg-blue-600 active:bg-blue-700 disabled:opacity-50"
            >
              {isPending ? '저장 중...' : '저장하기'}
            </button>
            {isSuccess && (
              <p className="mt-2 text-center text-xs text-green-500">닉네임이 변경되었습니다.</p>
            )}
            {isError && (
              <p className="mt-2 text-center text-xs text-red-500">저장에 실패했습니다. 다시 시도해주세요.</p>
            )}
          </div>

        </div>
      </main>
    </div>
  )
}
