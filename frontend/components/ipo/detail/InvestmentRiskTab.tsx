'use client'

import { AlertCircle, TrendingDown, Info, CircleCheck, AlertTriangle } from 'lucide-react'
import { IpoLoginPromptCard } from '@/components/ipo/detail/IpoLoginPromptCard'
import type { IpoAnalysis } from '@/types/ipo'

type RiskGrade = '안전' | '보통' | '위험'

const GRADE_CONFIG: Record<
  RiskGrade,
  {
    bgClass: string
    iconBg: string
    iconColor: string
    textColor: string
    watermarkColor: string
    Icon: typeof CircleCheck
  }
> = {
  안전: {
    bgClass: 'bg-green-50',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-500',
    textColor: 'text-emerald-500',
    watermarkColor: 'text-emerald-400',
    Icon: CircleCheck,
  },
  보통: {
    bgClass: 'bg-amber-50',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-500',
    textColor: 'text-amber-500',
    watermarkColor: 'text-amber-400',
    Icon: AlertTriangle,
  },
  위험: {
    bgClass: 'bg-rose-50',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-500',
    textColor: 'text-rose-500',
    watermarkColor: 'text-rose-400',
    Icon: AlertTriangle,
  },
}

const DEFAULT_GRADE = GRADE_CONFIG['보통']

const RISK_ICONS = [
  <AlertCircle key="alert" className="size-5 text-rose-500" />,
  <TrendingDown key="trend" className="size-5 text-amber-500" />,
  <Info key="info" className="size-5 text-blue-500" />,
  <AlertTriangle key="warn" className="size-5 text-orange-500" />,
  <AlertCircle key="alert2" className="size-5 text-violet-500" />,
]

interface InvestmentRiskTabProps {
  isLoggedIn: boolean
  analysis?: IpoAnalysis
}

function toGradeConfig(rating: string | null | undefined) {
  const value = (rating ?? '').trim() as RiskGrade
  return GRADE_CONFIG[value] ?? DEFAULT_GRADE
}

export function InvestmentRiskTab({ isLoggedIn, analysis }: InvestmentRiskTabProps) {
  if (!isLoggedIn) {
    return <IpoLoginPromptCard />
  }

  const aiRating = analysis?.aiRating ?? null
  const grade = toGradeConfig(aiRating)
  const GradeIcon = grade.Icon
  const overallOpinion = analysis?.riskFactors?.overallOpinion ?? null
  const risks = analysis?.riskFactors?.risks ?? []

  return (
    <div className="flex flex-col gap-3">
      {/* AI 위험도 등급 */}
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <div className="h-5 w-1 rounded-full bg-blue-500" />
          <h3 className="text-sm font-semibold text-slate-800">AI 투자위험 분석</h3>
        </div>

        <div className={`relative overflow-hidden rounded-xl p-4 ${grade.bgClass}`}>
          <div className="absolute -bottom-3 -right-3 opacity-[0.15]">
            <GradeIcon className={`size-28 ${grade.watermarkColor}`} strokeWidth={1.5} />
          </div>

          <div className="relative flex items-center gap-3">
            <div className={`flex size-8 shrink-0 items-center justify-center rounded-full ${grade.iconBg}`}>
              <GradeIcon className={`size-4 ${grade.iconColor}`} />
            </div>
            <div>
              <p className={`text-xl font-bold ${grade.textColor}`}>{aiRating ?? '보통'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 종합 의견 */}
      {overallOpinion && (
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <div className="h-5 w-1 rounded-full bg-blue-500" />
            <h3 className="text-sm font-semibold text-slate-800">종합 의견</h3>
          </div>

          <div className={`relative overflow-hidden rounded-xl p-4 ${grade.bgClass}`}>
            <div className="absolute -bottom-4 -right-4 opacity-[0.12]">
              <GradeIcon className={`size-32 ${grade.watermarkColor}`} strokeWidth={1} />
            </div>

            <div className="relative flex gap-3">
              <div className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-white shadow-sm`}>
                <GradeIcon className={`size-4 ${grade.iconColor}`} />
              </div>
              <div>
                <p className={`mb-1 text-sm font-bold ${grade.textColor}`}>{aiRating ?? '보통'}</p>
                <p className="text-sm leading-relaxed text-slate-700">{overallOpinion}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 상세 위험 요인 */}
      {risks.length > 0 && (
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <h3 className="mb-4 text-sm font-bold text-slate-900">상세 위험 요인</h3>
          <div className="flex flex-col">
            {risks.map((item, i) => (
              <div key={`${item.title}-${i}`}>
                {i > 0 && <div className="my-3 h-px bg-gray-100" />}
                <div className="flex gap-3">
                  <div className="mt-0.5 shrink-0">{RISK_ICONS[i % RISK_ICONS.length]}</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
