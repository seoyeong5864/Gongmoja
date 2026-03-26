'use client'

import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { PieChart, Bell, MessageSquare, Download } from 'lucide-react'
import { BASE_URL } from '@/lib/api-client-browser'

export function LoginForm() {
  const router = useRouter()

  function handleKakaoLogin() {
    window.location.href = `${BASE_URL}/oauth2/authorization/kakao`
  }

  return (
    <div className="relative flex min-h-dvh w-full max-w-md flex-col overflow-x-hidden">
      {/* Title Section */}
      <div className="flex flex-col items-center px-4 pt-20 pb-8">
        <Image
          src="/icons/icon-192x192.png"
          alt="공모자 로고"
          width={160}
          height={160}
          className="rounded-2xl"
        />
        <h1 className="text-[40px] font-bold tracking-tight text-slate-900">공모자</h1>
      </div>

      {/* 버튼 영역 */}
      <div className="flex flex-col gap-3 px-6">
        {/* Kakao Login Button */}
        <button
          type="button"
          onClick={handleKakaoLogin}
          className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FFE500] text-base font-bold text-black shadow-sm transition-colors hover:bg-[#F5DC00]"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 3C6.48 3 2 6.58 2 10.94c0 2.8 1.86 5.27 4.66 6.67-.15.56-.96 3.58-1 3.73 0 .15.05.3.16.39.07.06.16.09.25.09.1 0 .19-.04.27-.1.88-.65 3.53-2.44 4.09-2.84.52.07 1.04.1 1.57.1 5.52 0 10-3.58 10-7.98C22 6.58 17.52 3 12 3Z"
              fill="#0F172A"
            />
          </svg>
          <span className="truncate">카카오로 1초 만에 시작하기</span>
        </button>

        {/* 로그인 없이 사용하기 */}
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-14 w-full cursor-pointer items-center justify-center rounded-full border border-gray-300 bg-white text-base font-bold text-slate-700 shadow-sm transition-colors hover:bg-gray-50"
        >
          로그인 없이 사용하기
        </button>

        {/* 앱 설치 유도 */}
        <Link
          href="/install"
          className="flex items-center justify-center gap-1.5 py-2 text-sm text-slate-400"
        >
          <Download className="size-3.5" />
          홈 화면에 앱 추가하기
        </Link>
      </div>

      {/* Benefit Highlights */}
      <div className="mt-auto mb-8 px-4 pt-4">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-center text-sm font-bold text-slate-500">
            회원이 되면 제공되는 혜택
          </h2>

          <div className="grid grid-cols-3 gap-4">
            {/* 포트폴리오 관리 */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
                <PieChart className="h-5 w-5 text-blue-600" />
              </div>
              <span className="text-center text-[11px] leading-tight font-medium text-slate-900">
                내 포트폴리오
                <br />
                관리
              </span>
            </div>

            {/* 실시간 알림 */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                <Bell className="h-5 w-5 text-red-600" />
              </div>
              <span className="text-center text-[11px] leading-tight font-medium text-slate-900">
                실시간
                <br />
                알림
              </span>
            </div>

            {/* 커뮤니티 활동 */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50">
                <MessageSquare className="h-5 w-5 text-green-600" />
              </div>
              <span className="text-center text-[11px] leading-tight font-medium text-slate-900">
                커뮤니티
                <br />
                활동
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
