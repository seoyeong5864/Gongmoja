'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, Share, MoreVertical, Plus, Check } from 'lucide-react'

type DeviceTab = 'ios' | 'android'

function detectDevice(): DeviceTab {
  if (typeof navigator === 'undefined') return 'ios'
  return /Android/.test(navigator.userAgent) ? 'android' : 'ios'
}

const IOS_STEPS = [
  {
    Icon: Share,
    title: 'Safari에서 공유 버튼 탭',
    description: '화면 하단 가운데 네모+화살표 아이콘을 탭하세요.\nSafari 브라우저에서만 설치가 가능합니다.',
  },
  {
    Icon: Plus,
    title: '홈 화면에 추가 선택',
    description: '메뉴를 아래로 스크롤해서\n\'홈 화면에 추가\'를 탭하세요.',
  },
  {
    Icon: Check,
    title: '추가 탭',
    description: '우측 상단의 \'추가\'를 탭하면\n홈 화면에 앱이 추가됩니다.',
  },
]

const ANDROID_STEPS = [
  {
    Icon: MoreVertical,
    title: 'Chrome 우측 상단 메뉴 탭',
    description: '주소창 옆 점 세 개(⋮) 아이콘을\n탭하세요.',
  },
  {
    Icon: Plus,
    title: '홈 화면에 추가 선택',
    description: '메뉴에서 \'홈 화면에 추가\'를\n탭하세요.',
  },
  {
    Icon: Check,
    title: '설치 탭',
    description: '\'설치\'를 탭하면 홈 화면에\n앱 아이콘이 추가됩니다.',
  },
]

export default function InstallPage() {
  const [tab, setTab] = useState<DeviceTab>('ios')

  useEffect(() => {
    setTab(detectDevice())
  }, [])

  const steps = tab === 'ios' ? IOS_STEPS : ANDROID_STEPS

  return (
    <div className="flex min-h-dvh flex-col bg-[#F8F8F5]">
      {/* 헤더 */}
      <header className="flex items-center bg-[#F8F8F5] px-2 py-3">
        <Link
          href="/login"
          className="flex size-10 items-center justify-center rounded-full hover:bg-black/5"
        >
          <ChevronLeft className="size-5 text-slate-700" />
        </Link>
      </header>

      {/* 본문 */}
      <div className="flex flex-1 flex-col items-center px-6 pt-4">
        {/* 로고 + 서비스명 */}
        <Image
          src="/icons/icon-192x192.png"
          alt="공모자 로고"
          width={72}
          height={72}
          className="rounded-2xl"
        />
        <h1 className="mt-3 text-2xl font-bold text-slate-900">공모자</h1>
        <p className="mt-1 text-sm text-slate-500">홈 화면에 추가하고 앱처럼 사용하세요</p>

        {/* 디바이스 탭 */}
        <div className="mt-6 flex w-full max-w-xs rounded-xl bg-white p-1 shadow-sm">
          {(['ios', 'android'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors ${
                tab === t
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t === 'ios' ? '아이폰' : '갤럭시 · 안드로이드'}
            </button>
          ))}
        </div>

        {/* 브라우저 안내 */}
        <p className="mt-3 text-xs text-slate-400">
          {tab === 'ios' ? 'Safari 브라우저에서 진행해주세요' : 'Chrome 브라우저에서 진행해주세요'}
        </p>

        {/* 스텝 */}
        <div className="mt-6 w-full max-w-xs space-y-3">
          {steps.map(({ Icon, title, description }, i) => (
            <div key={i} className="flex items-start gap-4 rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50">
                <Icon className="size-5 text-blue-500" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-500">STEP {i + 1}</span>
                </div>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">{title}</p>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-500">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pb-10" />
    </div>
  )
}
