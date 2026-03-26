'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, Share, MoreVertical, Plus, Check, Download } from 'lucide-react'

type DeviceTab = 'ios' | 'android'

function detectDevice(): DeviceTab {
  if (typeof navigator === 'undefined') return 'ios'
  return /Android/.test(navigator.userAgent) ? 'android' : 'ios'
}

const IOS_STEPS = [
  {
    Icon: Share,
    title: 'Safari에서 공유 버튼 탭',
    description:
      '화면 하단 가운데 네모+화살표 아이콘을 탭하세요.\nSafari 브라우저에서만 설치가 가능합니다.',
  },
  {
    Icon: Plus,
    title: '홈 화면에 추가 선택',
    description: "메뉴를 아래로 스크롤해서\n'홈 화면에 추가'를 탭하세요.",
  },
  {
    Icon: Check,
    title: '추가 탭',
    description: "우측 상단의 '추가'를 탭하면\n홈 화면에 앱이 추가됩니다.",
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
    description: "메뉴에서 '홈 화면에 추가'를\n탭하세요.",
  },
  {
    Icon: Check,
    title: '설치 탭',
    description: "'설치'를 탭하면 홈 화면에\n앱 아이콘이 추가됩니다.",
  },
]

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function InstallPage() {
  const [tab, setTab] = useState<DeviceTab>('ios')
  const [installed, setInstalled] = useState(false)
  const [promptReady, setPromptReady] = useState(false)
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null)

  useEffect(() => {
    setTab(detectDevice())

    // 마운트 전에 캡처된 이벤트 확인
    const global = window as Window & { __pwaInstallPrompt?: BeforeInstallPromptEvent }
    if (global.__pwaInstallPrompt) {
      deferredPrompt.current = global.__pwaInstallPrompt
      setPromptReady(true)
    }

    const handler = (e: Event) => {
      e.preventDefault()
      deferredPrompt.current = e as BeforeInstallPromptEvent
      setPromptReady(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => setInstalled(true))

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt.current) return
    await deferredPrompt.current.prompt()
    const { outcome } = await deferredPrompt.current.userChoice
    if (outcome === 'accepted') setInstalled(true)
    deferredPrompt.current = null
  }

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

        {/* 안드로이드 직접 설치 버튼 */}
        {tab === 'android' && (
          <button
            onClick={handleInstall}
            disabled={installed || !promptReady}
            className="mt-4 flex w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-blue-500 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400"
          >
            <Download className="size-4" />
            {installed ? '설치 완료' : '바로 설치하기'}
          </button>
        )}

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
                <p className="mt-1 text-xs leading-relaxed whitespace-pre-line text-slate-500">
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
