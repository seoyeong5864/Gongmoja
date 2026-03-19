'use client'

import { Lock, Bot } from 'lucide-react'

interface CompanyAnalysisTabProps {
  isLoggedIn: boolean
}

export function CompanyAnalysisTab({ isLoggedIn }: CompanyAnalysisTabProps) {
  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
        <Lock className="size-8 text-gray-400" />
        <p className="text-sm font-medium text-slate-700">로그인이 필요한 서비스입니다</p>
        <p className="text-xs text-gray-400">로그인 후 기업 분석 정보를 확인하세요</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {/* AI 기업 요약 — 프리미엄 잠금 */}
      <div className="relative overflow-hidden rounded-2xl bg-white shadow-sm">
        {/* 흐릿한 배경 콘텐츠 */}
        <div className="pointer-events-none select-none p-4 blur-sm">
          <div className="mb-3 flex items-center gap-2">
            <div className="h-5 w-1 rounded-full bg-blue-500" />
            <h3 className="text-sm font-semibold text-slate-800">AI 기업 요약</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            코스모로보틱스는 산업용 로봇 및 자동화 설비를 제조하는 기업으로, 주요
            고객사에는 자동차 및 반도체 제조업체들이 있습니다. 최근 3년간 매출 성장률은
            연평균 15%를 기록하고 있으며, 영업이익률은 8~10% 수준을 유지하고 있습니다.
            수주 잔고는 지속적으로 증가 추세를 보이고 있어...
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 rounded-lg bg-blue-100" />
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            재무 안정성 측면에서 부채비율은 업계 평균 대비 낮은 수준이며, 현금 보유량이
            충분하여 단기적인 유동성 위험은 낮습니다.
          </p>
        </div>

        {/* 프리미엄 오버레이 */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 px-6 py-8 backdrop-blur-[2px]">
          <div className="flex size-12 items-center justify-center rounded-full bg-slate-100">
            <Lock className="size-5 text-slate-500" />
          </div>
          <h3 className="mt-3 text-base font-bold text-slate-900">프리미엄 회원 전용</h3>
          <p className="mt-1.5 text-center text-xs leading-relaxed text-slate-500">
            상세한 기업 분석 리포트와 AI 예측 데이터는
            <br />
            프리미엄 회원에게만 제공됩니다.
          </p>
          <button className="mt-4 w-full rounded-xl bg-blue-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-600">
            프리미엄 구독하기
          </button>
        </div>
      </div>

      {/* AI 분석가와 대화하기 */}
      <button className="flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-4 shadow-sm transition-colors hover:bg-gray-50">
        <Bot className="size-5 text-blue-500" />
        <span className="text-sm font-medium text-slate-700">AI 분석가와 대화하기</span>
      </button>
    </div>
  )
}
