'use client'

import { AlertCircle, TrendingDown, Info, CircleCheck, CircleMinus, AlertTriangle } from 'lucide-react'
import { IpoLoginPromptCard } from '@/components/ipo/detail/IpoLoginPromptCard'
import type { IpoAnalysis } from '@/types/ipo'

type RiskGrade = '낮음' | '보통' | '높음'

type RiskItem = {
  icon: React.ReactNode
  title: string
  description: string
}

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
  낮음: {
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
    Icon: CircleMinus,
  },
  높음: {
    bgClass: 'bg-rose-50',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-500',
    textColor: 'text-rose-500',
    watermarkColor: 'text-rose-400',
    Icon: AlertTriangle,
  },
}

const DEFAULT_RISK_ITEMS: RiskItem[] = [
  {
    icon: <AlertCircle className="size-5 text-rose-500" />,
    title: '수요예측 경쟁률 변동성',
    description:
      '기관 수요예측 결과와 공모가 확정 과정에 따라 상장 후 가격 흐름이 크게 달라질 수 있습니다.',
  },
  {
    icon: <TrendingDown className="size-5 text-amber-500" />,
    title: '실적 대비 밸류에이션 부담',
    description:
      '현재 실적과 비교해 공모가가 높게 평가된 경우 상장 직후 차익 실현 매물이 빠르게 나올 수 있습니다.',
  },
  {
    icon: <Info className="size-5 text-blue-500" />,
    title: '유통가능 물량과 오버행',
    description:
      '상장 후 바로 시장에 나올 수 있는 물량이 많거나 보호예수 해제 일정이 짧으면 주가 부담 요인이 될 수 있습니다.',
  },
]

const RISK_ICONS = [
  <AlertCircle key="alert" className="size-5 text-rose-500" />,
  <TrendingDown key="trend" className="size-5 text-amber-500" />,
  <Info key="info" className="size-5 text-blue-500" />,
] as const

interface InvestmentRiskTabProps {
  isLoggedIn: boolean
  analysis?: IpoAnalysis
}

function toRiskGrade(rating: string | null | undefined): RiskGrade {
  const value = rating?.trim().toLowerCase() ?? ''

  if (
    value.includes('높') ||
    value.includes('위험') ||
    value.includes('high')
  ) {
    return '높음'
  }

  if (
    value.includes('낮') ||
    value.includes('안전') ||
    value.includes('low')
  ) {
    return '낮음'
  }

  return '보통'
}

function splitRiskLines(riskFactors: string): string[] {
  return riskFactors
    .split(/\r?\n+/)
    .flatMap((line) => line.split(/(?=\d+\.)|(?=•)|(?=- )/g))
    .map((line) => line.replace(/^\s*(\d+\.\s*|•\s*|-+\s*)/, '').trim())
    .filter(Boolean)
}

function parseRiskFactorLine(line: string): { title: string; description: string } {
  const normalized = line.trim()
  const separatorMatch = normalized.match(/^(.+?)[\s]*[:：-][\s]*(.+)$/)

  if (separatorMatch) {
    return {
      title: separatorMatch[1].trim(),
      description: separatorMatch[2].trim(),
    }
  }

  const sentenceMatch = normalized.match(/^(.+?[.!?。])\s*(.+)$/)
  if (sentenceMatch) {
    return {
      title: sentenceMatch[1].trim(),
      description: sentenceMatch[2].trim(),
    }
  }

  return {
    title: '위험 요인',
    description: normalized,
  }
}

function getRiskItems(riskFactors: string | null | undefined): RiskItem[] {
  if (!riskFactors?.trim()) return DEFAULT_RISK_ITEMS

  const parsedItems = splitRiskLines(riskFactors)
    .map(parseRiskFactorLine)
    .filter((item) => item.title || item.description)
    .slice(0, 5)
    .map((item, index) => ({
      icon: RISK_ICONS[index % RISK_ICONS.length],
      title: item.title,
      description: item.description,
    }))

  return parsedItems.length > 0 ? parsedItems : DEFAULT_RISK_ITEMS
}

export function InvestmentRiskTab({ isLoggedIn, analysis }: InvestmentRiskTabProps) {
  const currentGrade = toRiskGrade(analysis?.aiRating)
  const grade = GRADE_CONFIG[currentGrade]
  const GradeIcon = grade.Icon
  const riskItems = getRiskItems(analysis?.riskFactors)

  if (!isLoggedIn) {
    return <IpoLoginPromptCard />
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-5 w-1 rounded-full bg-blue-500" />
            <h3 className="text-sm font-semibold text-slate-800">AI 투자위험 분석</h3>
          </div>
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
              <p className="mb-0.5 text-xs text-slate-400">AI 분석 기준 위험도</p>
              <p className={`text-xl font-bold ${grade.textColor}`}>{currentGrade}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <h3 className="mb-4 text-sm font-bold text-slate-900">투자위험 포인트</h3>
        <div className="flex flex-col">
          {riskItems.map((item, i) => (
            <div key={`${item.title}-${i}`}>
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
