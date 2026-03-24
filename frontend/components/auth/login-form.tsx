'use client'

import { useRouter } from 'next/navigation'
import { X, Gift, PieChart, Bell, MessageSquare } from 'lucide-react'
import { BASE_URL } from '@/lib/api-client-browser'

export function LoginForm() {
  const router = useRouter()

  function handleKakaoLogin() {
    window.location.href = `${BASE_URL}/oauth2/authorization/kakao`
  }

  function handleClose() {
    router.back()
  }

  return (
    <div
      className="relative flex min-h-dvh w-full max-w-md flex-col overflow-x-hidden"
      style={{
        backgroundColor: '#F8F8F5',
        fontFamily: 'var(--font-noto-sans-kr), "Noto Sans KR", sans-serif',
      }}
    >
      {/* Header — Close Button */}
      <div className="flex items-center justify-end p-4 pb-2">
        <button
          type="button"
          onClick={handleClose}
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-transparent transition-colors hover:bg-black/5"
          aria-label="닫기"
        >
          <X className="h-6 w-6 text-slate-900" />
        </button>
      </div>

      {/* Title Section */}
      <div className="flex flex-col items-center px-4 pt-8 pb-10">
        {/* Gift Icon */}
        <div
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-full"
          style={{ backgroundColor: 'rgba(255, 229, 0, 0.2)' }}
        >
          <Gift className="h-9 w-9" style={{ color: '#CA8A04' }} />
        </div>

        {/* Title */}
        <h1 className="max-w-[280px] text-center text-[28px] leading-tight font-bold tracking-tight text-slate-900">
          로그인하고 모든 혜택을 누려보세요
        </h1>
      </div>

      {/* Kakao Login Button */}
      <div className="flex flex-col px-6">
        <button
          type="button"
          onClick={handleKakaoLogin}
          className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-base font-bold text-black shadow-sm transition-colors"
          style={{ backgroundColor: '#FFE500' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#F5DC00'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#FFE500'
          }}
        >
          {/* Kakao Speech Bubble Icon */}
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
      </div>

      {/* Benefit Highlights — pushed to bottom */}
      <div className="mt-auto mb-8 px-6 pt-12">
        <div
          className="rounded-2xl border p-6 shadow-sm"
          style={{
            backgroundColor: '#FFFFFF',
            borderColor: 'rgba(0, 0, 0, 0.06)',
          }}
        >
          <h2 className="mb-4 text-center text-sm font-bold" style={{ color: '#64748B' }}>
            회원이 되면 제공되는 혜택
          </h2>

          <div className="grid grid-cols-3 gap-4">
            {/* 포트폴리오 관리 */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: '#F1F5F9' }}
              >
                <PieChart className="h-5 w-5" style={{ color: '#2563EB' }} />
              </div>
              <span
                className="text-center text-[11px] leading-tight font-medium"
                style={{ color: '#0F172A' }}
              >
                내 포트폴리오
                <br />
                관리
              </span>
            </div>

            {/* 실시간 알림 */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: '#FEF2F2' }}
              >
                <Bell className="h-5 w-5" style={{ color: '#DC2626' }} />
              </div>
              <span
                className="text-center text-[11px] leading-tight font-medium"
                style={{ color: '#0F172A' }}
              >
                실시간
                <br />
                알림
              </span>
            </div>

            {/* 커뮤니티 활동 */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full"
                style={{ backgroundColor: '#F0FDF4' }}
              >
                <MessageSquare className="h-5 w-5" style={{ color: '#16A34A' }} />
              </div>
              <span
                className="text-center text-[11px] leading-tight font-medium"
                style={{ color: '#0F172A' }}
              >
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
