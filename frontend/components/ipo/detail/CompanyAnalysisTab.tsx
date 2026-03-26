'use client'

import { Bot, Info, BarChart2, FileText, Building2, TrendingUp, ShoppingBag, Map } from 'lucide-react'
import { IpoLoginPromptCard } from '@/components/ipo/detail/IpoLoginPromptCard'
import { PerformanceChart } from '@/components/ipo/detail/PerformanceChart'
import type { IpoAnalysis } from '@/types/ipo'

interface CompanyAnalysisTabProps {
  isLoggedIn: boolean
  analysis?: IpoAnalysis
}

const PROSPECTUS_SECTIONS = [
  { key: 'businessModel' as const, label: '수익모델', Icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-50' },
  { key: 'marketStatus' as const, label: '시장현황', Icon: Map, color: 'text-violet-500', bg: 'bg-violet-50' },
  { key: 'coreProducts' as const, label: '핵심제품', Icon: ShoppingBag, color: 'text-emerald-500', bg: 'bg-emerald-50' },
]

export function CompanyAnalysisTab({ isLoggedIn, analysis }: CompanyAnalysisTabProps) {
  if (!isLoggedIn) {
    return <IpoLoginPromptCard />
  }

  const chartData = (analysis?.annualFinancials ?? [])
    .sort((a, b) => a.baseYear - b.baseYear)
    .map((f) => ({
      year: String(f.baseYear),
      revenue: Math.round((f.revenue ?? 0) / 100_000_000),
      operatingProfit: Math.round((f.opProfit ?? 0) / 100_000_000),
    }))

  const latestYear = chartData.at(-1)?.year ?? ''

  const hasProspectus =
    analysis?.prospectusSum?.businessModel ||
    analysis?.prospectusSum?.marketStatus ||
    analysis?.prospectusSum?.coreProducts

  const financeParagraphs = analysis?.financeSummary?.filter((s) => s.trim().length > 0) ?? []

  return (
    <div className="flex flex-col gap-0">
      <div className="rounded-2xl bg-white shadow-sm">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4">
          <div className="flex items-center gap-2">
            <Building2 className="size-5 text-blue-500" />
            <h2 className="text-base font-bold text-slate-900">기업분석</h2>
          </div>
          <button className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100">
            <Bot className="size-3.5 text-blue-500" />
            AI 요약 보기
          </button>
        </div>

        <div className="h-px bg-slate-100" />

        {/* 기업분석 섹션 */}
        <div className="px-6 py-5">
          <div className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
            <Info className="size-3.5 shrink-0" />
            <span>DART 공시자료를 바탕으로 핵심 내용을 요약했어요</span>
          </div>

          {hasProspectus ? (
            <div className="flex flex-col gap-5">
              {PROSPECTUS_SECTIONS.map(({ key, label, Icon, color, bg }) => {
                const text = analysis?.prospectusSum?.[key]
                if (!text) return null
                return (
                  <div key={key} className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`flex size-6 items-center justify-center rounded-md ${bg}`}>
                        <Icon className={`size-3.5 ${color}`} />
                      </div>
                      <span className="text-sm font-semibold text-slate-800">{label}</span>
                    </div>
                    <p className="pl-8 text-sm leading-relaxed text-slate-600">{text}</p>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-slate-500">분석 요약 데이터가 아직 없습니다.</p>
          )}
        </div>

        {/* 실적 차트 */}
        {chartData.length > 0 && (
          <>
            <div className="h-px bg-slate-100" />

            <div className="px-6 py-5">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <BarChart2 className="size-4 text-slate-500" />
                  <span className="text-sm font-semibold text-slate-800">
                    최근 {chartData.length}개년 실적 추이
                  </span>
                </div>
                <span className="text-xs text-slate-400">(단위: 억원)</span>
              </div>

              <div className="h-40">
                <PerformanceChart data={chartData} latestYear={latestYear} />
              </div>

              <div className="mt-3 flex items-center justify-center gap-5">
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-blue-200" />
                  <span className="text-xs text-slate-500">매출액</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-blue-500" />
                  <span className="text-xs text-slate-500">영업이익</span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* 재무제표 분석 */}
        {financeParagraphs.length > 0 && (
          <>
            <div className="h-px bg-slate-100" />

            <div className="px-6 py-5">
              <div className="mb-4 flex items-center gap-1.5">
                <FileText className="size-4 text-slate-500" />
                <span className="text-sm font-semibold text-slate-800">재무제표 분석</span>
              </div>
              <div className="flex flex-col gap-4">
                {financeParagraphs.map((paragraph, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
                      {i + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-slate-600">{paragraph}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
