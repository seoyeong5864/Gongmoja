'use client'

import { AlertCircle, TrendingDown, Info, CircleCheck, CircleMinus, AlertTriangle } from 'lucide-react'

type RiskGrade = '추천' | '보통' | '위험'

const GRADE_CONFIG: Record<RiskGrade, {
  bgColor: string
  iconBg: string
  iconColor: string
  textColor: string
  watermarkColor: string
  Icon: typeof CircleCheck
}> = {
  추천: {
    bgColor: '#F0FFF4',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-500',
    textColor: 'text-emerald-500',
    watermarkColor: 'text-emerald-400',
    Icon: CircleCheck,
  },
  보통: {
    bgColor: '#FFF9F0',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-500',
    textColor: 'text-amber-500',
    watermarkColor: 'text-amber-400',
    Icon: CircleMinus,
  },
  위험: {
    bgColor: '#FFF0F0',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-500',
    textColor: 'text-rose-500',
    watermarkColor: 'text-rose-400',
    Icon: AlertTriangle,
  },
}

interface RiskItem {
  icon: React.ReactNode
  title: string
  description: string
}

const RISK_ITEMS: RiskItem[] = [
  {
    icon: <AlertCircle className="size-5 text-rose-500" />,
    title: '매출 편중 위험',
    description:
      '특정 주요 고객사에 대한 매출 의존도가 60% 이상으로 매우 높습니다. 해당 고객사와의 거래 축소 시 실적에 큰 타격을 받을 수 있습니다.',
  },
  {
    icon: <TrendingDown className="size-5 text-amber-500" />,
    title: '수익성 악화 우려',
    description:
      '원자재 가격 상승으로 인해 영업이익률이 하락하는 추세입니다. 가격 전가력이 충분한지 모니터링이 필요합니다.',
  },
  {
    icon: <Info className="size-5 text-blue-500" />,
    title: '오버행(잠재적 매도 물량) 이슈',
    description:
      '상장 후 1개월 시점에 재무적 투자자(FI)의 보호예수물량(약 15%)이 해제될 예정입니다. 단기적인 주가 변동성에 주의하세요.',
  },
]

import type { IpoAnalysis } from '@/types/ipo'

interface InvestmentRiskTabProps {
  isLoggedIn: boolean
  analysis?: IpoAnalysis
}

function toRiskGrade(rating: string | null | undefined): RiskGrade {
  if (rating === '추천') return '추천'
  if (rating === '위험') return '위험'
  return '보통'
}

export function InvestmentRiskTab({ isLoggedIn, analysis }: InvestmentRiskTabProps) {
  const currentGrade: RiskGrade = toRiskGrade(analysis?.aiRating)
  const grade = GRADE_CONFIG[currentGrade]
  const GradeIcon = grade.Icon

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
        <AlertTriangle className="size-8 text-gray-400" />
        <p className="text-sm font-medium text-slate-700">로그인이 필요한 서비스입니다</p>
        <p className="text-xs text-gray-400">로그인 후 투자 위험 분석을 확인하세요</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {/* AI 투자 위험 분석 */}
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-5 w-1 rounded-full bg-blue-500" />
            <h3 className="text-sm font-semibold text-slate-800">AI 투자 위험 분석</h3>
          </div>
          <span className="text-xs text-slate-400">Last updated: 10분 전</span>
        </div>

        {/* 종합 등급 카드 */}
        <div className="relative overflow-hidden rounded-xl p-4" style={{ backgroundColor: grade.bgColor }}>
          {/* 배경 워터마크 */}
          <div className="absolute -bottom-3 -right-3 opacity-[0.15]">
            <GradeIcon className={`size-28 ${grade.watermarkColor}`} strokeWidth={1.5} />
          </div>

          <div className="relative flex items-center gap-3">
            <div className={`flex size-8 shrink-0 items-center justify-center rounded-full ${grade.iconBg}`}>
              <GradeIcon className={`size-4 ${grade.iconColor}`} />
            </div>
            <div>
              <p className="mb-0.5 text-xs text-slate-400">AI 분석 종합 등급</p>
              <p className={`text-xl font-bold ${grade.textColor}`}>{currentGrade}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 상세 위험 요인 */}
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <h3 className="mb-4 text-sm font-bold text-slate-900">상세 위험 요인</h3>
        <div className="flex flex-col">
          {RISK_ITEMS.map((item, i) => (
            <div key={item.title}>
              {i > 0 && <div className="my-3 h-px bg-gray-100" />}
              <div className="flex gap-3">
                <div className="mt-0.5 shrink-0">{item.icon}</div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
