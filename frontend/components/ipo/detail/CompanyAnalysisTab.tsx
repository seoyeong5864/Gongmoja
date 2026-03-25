'use client'

import { Bot, Info, BarChart2, FileText, Building2 } from 'lucide-react'
import { PerformanceChart } from '@/components/ipo/detail/PerformanceChart'

interface CompanyAnalysisTabProps {
  isLoggedIn: boolean
}

const performanceData = [
  { year: '2021', revenue: 45, operatingProfit: 18 },
  { year: '2022', revenue: 62, operatingProfit: 28 },
  { year: '2023', revenue: 88, operatingProfit: 42 },
  { year: '2024', revenue: 80, operatingProfit: 52 },
]

export function CompanyAnalysisTab({ isLoggedIn }: CompanyAnalysisTabProps) {
  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-slate-100">
          <FileText className="size-5 text-slate-500" />
        </div>
        <p className="text-sm font-medium text-slate-700">로그인이 필요한 서비스입니다</p>
        <p className="text-xs text-gray-400">로그인 후 기업 분석 정보를 확인하세요</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0">
      <div className="rounded-2xl bg-white shadow-sm">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4">
          <div className="flex items-center gap-2">
            <Building2 className="size-5 text-blue-500" />
            <h2 className="text-base font-bold text-slate-900">기업 분석</h2>
          </div>
          <button className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100">
            <Bot className="size-3.5 text-blue-500" />
            투자설명서 요약봇
          </button>
        </div>

        <div className="h-px bg-slate-100" />

        {/* DART 전자공시 핵심 사업 요약 */}
        <div className="px-6 py-5">
          <div className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
            <Info className="size-3.5 shrink-0" />
            <span>DART 전자공시 기반 핵심 사업 요약</span>
          </div>
          <ul className="flex flex-col gap-4">
            <li className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-400" />
              국내 1위 산업용 AI 비전 검사 솔루션 제공 기업으로, 반도체 및 디스플레이 공정에 특화된 기술력 보유.
            </li>
            <li className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-400" />
              최근 3년간 R&D 투자 비율 15% 이상 유지하며 차세대 딥러닝 기반 불량 검출 알고리즘 고도화
            </li>
            <li className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-400" />
              주요 매출처는 삼성전자, SK하이닉스 등 대형 제조사로 안정적인 매출 기반 확보.
            </li>
          </ul>
        </div>

        <div className="h-px bg-slate-100" />

        {/* 최근 4개년 실적 추이 */}
        <div className="px-6 py-5">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <BarChart2 className="size-4 text-slate-500" />
              <span className="text-sm font-semibold text-slate-800">최근 4개년 실적 추이</span>
            </div>
            <span className="text-xs text-slate-400">(단위: 억원)</span>
          </div>

          {/* 바 차트 */}
          <div className="h-40">
            <PerformanceChart data={performanceData} />
          </div>

          {/* 범례 */}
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

        <div className="h-px bg-slate-100" />

        {/* 재무재표 분석 */}
        <div className="px-6 py-5">
          <div className="mb-4 flex items-center gap-1.5">
            <FileText className="size-4 text-slate-500" />
            <span className="text-sm font-semibold text-slate-800">재무재표 분석</span>
          </div>
          <button className="mb-3 text-sm font-medium text-blue-500 hover:underline">
            핵심 경쟁력: 로봇 제어 기술 내재화
          </button>
          <p className="mb-3 text-sm leading-relaxed text-slate-600">
            코스모로보틱스는 산업용 및 서비스용 로봇 제조를 주력으로 하는 기업으로, 특히 물류 자동화 시스템과 스마트 팩토리 솔루션 분야에서 독보적인 기술력을 보유하고 있습니다.
          </p>
          <p className="text-sm leading-relaxed text-slate-600">
            2023년에는 해외 매출 비중이 40%를 넘어서며 글로벌 시장에서의 입지를 강화하고 있으며, 최근 대형 물류센터 수주를 통해 안정적인 매출 기반을 확보했습니다.
          </p>
        </div>
      </div>
    </div>
  )
}
