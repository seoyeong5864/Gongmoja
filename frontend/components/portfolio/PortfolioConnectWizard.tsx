'use client'

import { useState, useEffect } from 'react'
import { X, Check, RotateCcw } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cn } from '@/lib/utils'
import { apiBrowser } from '@/lib/api-client-browser'
import { portfolioKeys } from '@/lib/query-keys'
import { useMemberName } from '@/hooks/queries/useMemberQueries'
import type { SpringApiResponse } from '@/types/api'

// ─── 금융사 데이터 ────────────────────────────────────────────────────────────

const SECURITIES = [
  '미래에셋', '키움', 'KB', '삼성', '한국투자', '신한투자',
  'NH투자', '하나증권', '대신', '카카오페이', '토스', '메리츠',
  '교보', '유안타', '다올투자', 'DB금융', '신영', '유진투자',
  '이베스트', 'SK증권', '케이프투자', '하이투자', '한화투자', 'IBK투자',
  'BNK투자', '코리아에셋', '포스증권', '현대차투자', '부국', '산업',
]

const BANKS = [
  'KB국민', '신한', '하나', '우리', 'NH농협', 'IBK기업',
  'KDB산업', '카카오뱅크', '케이뱅크', '토스뱅크', 'SC제일', '씨티',
  '대구', '부산', '광주', '전북', '경남', '제주',
  '수협', '우체국', '새마을금고', '신협', 'BNK부산', 'BNK경남',
  'SH수협', '하나저축', '전북은행',
]

const SAVINGS_BANKS = [
  'SBI저축', '웰컴저축', 'OK저축', '한국투자저축', 'JT저축',
  '다올저축', '모아저축', '스타저축', '애큐온저축', '페퍼저축',
  'IBK저축', '하나저축', '신한저축',
]

type TabType = '증권' | '은행' | '저축은행'
type Step = 1 | 2 | 3

// ─── 메인 컴포넌트 ────────────────────────────────────────────────────────────

export function PortfolioConnectWizard({ isConnected }: { isConnected: boolean }) {
  const [visible, setVisible] = useState(false)
  const [step, setStep] = useState<Step>(1)
  const queryClient = useQueryClient()
  const { data: memberName } = useMemberName(true)

  useEffect(() => {
    if (isConnected) {
      localStorage.setItem('portfolioConnected', 'true')
      return
    }
    const connected = localStorage.getItem('portfolioConnected')
    if (!connected) setVisible(true)
  }, [isConnected])

  const connectMutation = useMutation({
    mutationFn: () => apiBrowser.post<SpringApiResponse<object>>('/portfolio', {}),
    onSuccess: () => {
      localStorage.setItem('portfolioConnected', 'true')
      queryClient.invalidateQueries({ queryKey: portfolioKeys.all })
      setVisible(false)
    },
  })

  if (!visible) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-white">
      <div className="flex h-full w-full max-w-107.5 flex-col">
        {/* 닫기 버튼 */}
        <div className="flex shrink-0 items-center justify-end px-4 pt-4">
          <button
            onClick={() => setVisible(false)}
            className="flex size-9 items-center justify-center rounded-full hover:bg-gray-100"
          >
            <X className="size-5 text-gray-600" />
          </button>
        </div>

        {step === 1 && <Step1Auth onNext={() => setStep(2)} />}
        {step === 2 && <Step2Select onNext={() => setStep(3)} />}
        {step === 3 && (
          <Step3Connect
            memberName={memberName ?? '사용자'}
            onBack={() => setStep(2)}
            onNext={() => connectMutation.mutate()}
            isPending={connectMutation.isPending}
          />
        )}
      </div>
    </div>
  )
}

// ─── Step 1: 인증 ─────────────────────────────────────────────────────────────

function Step1Auth({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-1 flex-col px-6">
      <div className="flex-1 pt-8">
        <h1 className="text-2xl font-bold leading-snug text-slate-900">
          가장 간편하고 안전한{'\n'}
          <span className="text-blue-500">SSAFY인증서</span>로 인증할게요
        </h1>

        {/* 인증서 카드 */}
        <div className="mt-12 flex justify-center">
          <div className="relative w-full max-w-72 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 shadow-md">
            {/* 상단 */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <div className="flex size-6 items-center justify-center rounded bg-blue-600 text-xs font-bold text-white">
                    S
                  </div>
                  <span className="text-sm font-bold text-slate-800">SSAFY 인증서</span>
                </div>
                <p className="mt-1.5 text-xs text-gray-500">2028.12.11. 만료</p>
              </div>
              <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 shadow-sm">
                <span className="text-lg font-bold text-white">S</span>
              </div>
            </div>

            {/* 하단 */}
            <div className="mt-6 flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-full border-2 border-blue-300">
                <Check className="size-4 text-blue-500" strokeWidth={3} />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-700">전자서명법을 따른</p>
                <p className="text-xs text-gray-500">안전한 전자서명인증사업자</p>
              </div>
            </div>

            {/* 워터마크 */}
            <div className="absolute right-4 bottom-3 text-xs font-bold tracking-widest text-blue-200 select-none">
              SSAFY CERT
            </div>
          </div>
        </div>

        {/* 다른 방법 */}
        <div className="mt-8 flex justify-center">
          <button className="flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-500 hover:bg-gray-50">
            <RotateCcw className="size-3.5" />
            다른 방법으로 인증
          </button>
        </div>
      </div>

      <div className="shrink-0 pb-8 pt-4">
        <button
          onClick={onNext}
          className="w-full rounded-2xl bg-blue-500 py-4 text-base font-bold text-white transition-colors hover:bg-blue-600"
        >
          다음
        </button>
      </div>
    </div>
  )
}

// ─── Step 2: 선택 ─────────────────────────────────────────────────────────────

function Step2Select({ onNext }: { onNext: () => void }) {
  const [activeTab, setActiveTab] = useState<TabType>('증권')
  const [selectedMap, setSelectedMap] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {}
    ;[...SECURITIES, ...BANKS, ...SAVINGS_BANKS].forEach((name) => { map[name] = true })
    return map
  })

  const currentList = activeTab === '증권' ? SECURITIES : activeTab === '은행' ? BANKS : SAVINGS_BANKS
  const totalSelected = Object.values(selectedMap).filter(Boolean).length
  const allCurrentSelected = currentList.every((name) => selectedMap[name])

  const toggleSelectAll = () => {
    const next = { ...selectedMap }
    currentList.forEach((name) => { next[name] = !allCurrentSelected })
    setSelectedMap(next)
  }

  const toggleItem = (name: string) => {
    setSelectedMap((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const TABS: { label: TabType; count: number }[] = [
    { label: '증권', count: 30 },
    { label: '은행', count: 27 },
    { label: '저축은행', count: SAVINGS_BANKS.length },
  ]

  const ITEM_COLORS = [
    'bg-yellow-400 text-yellow-900',
    'bg-blue-500 text-white',
    'bg-emerald-500 text-white',
    'bg-rose-500 text-white',
    'bg-indigo-500 text-white',
    'bg-orange-400 text-white',
  ]

  return (
    <div className="flex flex-1 flex-col overflow-hidden px-4">
      <h1 className="shrink-0 pt-4 text-2xl font-bold text-slate-900">어떤 금융사를 연결할까요?</h1>

      {/* 탭 */}
      <div className="mt-5 flex shrink-0 gap-2">
        {TABS.map(({ label, count }) => (
          <button
            key={label}
            onClick={() => setActiveTab(label)}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-semibold transition-colors',
              activeTab === label
                ? 'bg-slate-800 text-white'
                : 'bg-gray-100 text-gray-500',
            )}
          >
            {label} {activeTab === label && <span className="text-green-400">{count}</span>}
          </button>
        ))}
      </div>

      {/* 전체 선택 */}
      <button
        onClick={toggleSelectAll}
        className={cn(
          'mt-4 shrink-0 flex w-full items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-semibold transition-colors',
          allCurrentSelected
            ? 'border-green-500 text-green-600'
            : 'border-gray-200 text-gray-400',
        )}
      >
        {allCurrentSelected && <Check className="size-4" strokeWidth={3} />}
        {activeTab} 전체 선택
      </button>

      {/* 기관 그리드 */}
      <div className="mt-3 flex-1 overflow-y-auto scrollbar-hide">
        <div className="grid grid-cols-3 gap-2 pb-4">
          {currentList.map((name, i) => {
            const selected = selectedMap[name]
            const colorClass = ITEM_COLORS[i % ITEM_COLORS.length]
            return (
              <button
                key={name}
                onClick={() => toggleItem(name)}
                className={cn(
                  'relative flex flex-col items-center gap-2 rounded-xl border-2 p-3 transition-colors',
                  selected ? 'border-green-500' : 'border-gray-100',
                )}
              >
                {selected && (
                  <div className="absolute top-2 right-2">
                    <Check className="size-3.5 text-green-500" strokeWidth={3} />
                  </div>
                )}
                <div className={cn('flex size-12 items-center justify-center rounded-xl text-sm font-bold', colorClass)}>
                  {name.charAt(0)}
                </div>
                <span className="text-xs font-medium text-slate-700">{name}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="shrink-0 pb-8 pt-3">
        <button
          onClick={onNext}
          disabled={totalSelected === 0}
          className="w-full rounded-2xl bg-green-500 py-4 text-base font-bold text-white transition-colors hover:bg-green-600 disabled:opacity-50"
        >
          {totalSelected}개 연결하기
        </button>
      </div>
    </div>
  )
}

// ─── Step 3: 연결 확인 ────────────────────────────────────────────────────────

function Step3Connect({
  memberName,
  onBack,
  onNext,
  isPending,
}: {
  memberName: string
  onBack: () => void
  onNext: () => void
  isPending: boolean
}) {
  const CATEGORIES = [
    { label: '증권', colorBg: 'bg-emerald-100', colorText: 'text-emerald-600', icon: '📈' },
    { label: '은행', colorBg: 'bg-yellow-100', colorText: 'text-yellow-600', icon: '🏦' },
    { label: '저축은행', colorBg: 'bg-yellow-100', colorText: 'text-yellow-600', icon: '💰' },
  ]

  return (
    <div className="flex flex-1 flex-col px-6">
      <div className="flex-1 pt-8">
        <h1 className="text-2xl font-bold leading-snug text-slate-900">
          {memberName}님이 거래 중인 곳만{'\n'}안전하게 연결할게요
        </h1>

        <div className="mt-10 flex flex-col gap-4">
          {CATEGORIES.map(({ label, colorBg, colorText, icon }) => (
            <div key={label} className="flex items-center justify-between rounded-2xl bg-gray-50 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className={cn('flex size-12 items-center justify-center rounded-xl text-xl', colorBg)}>
                  {icon}
                </div>
                <span className="text-base font-semibold text-slate-800">{label}</span>
              </div>
              <Check className="size-5 text-green-500" strokeWidth={3} />
            </div>
          ))}
        </div>
      </div>

      <div className="shrink-0 pb-8 pt-4 flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 rounded-2xl bg-gray-100 py-4 text-base font-semibold text-gray-700 transition-colors hover:bg-gray-200"
        >
          직접 고르기
        </button>
        <button
          onClick={onNext}
          disabled={isPending}
          className="flex-1 rounded-2xl bg-green-500 py-4 text-base font-bold text-white transition-colors hover:bg-green-600 disabled:opacity-50"
        >
          {isPending ? '연결 중...' : '다음'}
        </button>
      </div>
    </div>
  )
}
