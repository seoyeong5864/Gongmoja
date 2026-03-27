'use client'

import { Suspense, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Check, Pencil } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { cn } from '@/lib/utils'
import { ipoKeys } from '@/lib/query-keys'
import { getIpoDetailHeaderBrowser, getIpoOverviewBrowser, getIpoAnalysisBrowser } from '@/lib/api/ipo.browser'
import { CompanyAnalysisTab } from '@/components/ipo/detail/CompanyAnalysisTab'
import { InvestmentRiskTab } from '@/components/ipo/detail/InvestmentRiskTab'
import { CommunityTab } from '@/components/ipo/detail/CommunityTab'
import { IpoNewsTab } from '@/components/ipo/detail/IpoNewsTab'

const TOP_TABS = ['상세정보', '뉴스', '커뮤니티'] as const
const DETAIL_TABS = ['공모정보', '기업분석', '투자위험'] as const

type TopTab = (typeof TOP_TABS)[number]
type DetailTab = (typeof DETAIL_TABS)[number]

const BROKER_COLORS = [
  { bg: 'bg-yellow-400', text: 'text-yellow-900' },
  { bg: 'bg-slate-700', text: 'text-white' },
  { bg: 'bg-blue-500', text: 'text-white' },
  { bg: 'bg-emerald-500', text: 'text-white' },
  { bg: 'bg-rose-500', text: 'text-white' },
]

function formatDate(dt: string | null | undefined): string {
  if (!dt) return '미정'
  const d = new Date(dt)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${mm}.${dd}`
}

function buildTimeline(header: { dfStartDt: string | null; dfEndDt: string | null; subStartDt: string | null; subEndDt: string | null; refundDt: string | null; listingDt: string | null } | undefined) {
  const now = new Date()

  const steps = [
    { step: 1, label: '수요예측', dt: header?.dfEndDt ?? null },
    { step: 2, label: '공모청약', dt: header?.subEndDt ?? null },
    { step: 3, label: '환불일', dt: header?.refundDt ?? null },
    { step: 4, label: '상장일', dt: header?.listingDt ?? null },
  ]

  return steps.map((s) => {
    const date = s.dt ? new Date(s.dt) : null
    const completed = date ? now > date : false
    const active = (() => {
      if (s.step === 1) {
        const dfStart = header?.dfStartDt ? new Date(header.dfStartDt) : null
        return dfStart && date ? now >= dfStart && now <= date : false
      }
      if (s.step === 2) {
        const subStart = header?.subStartDt ? new Date(header.subStartDt) : null
        const subEnd = header?.subEndDt ? new Date(header.subEndDt) : null
        return subStart && subEnd ? now >= subStart && now <= subEnd : false
      }
      return false
    })()
    return { ...s, date: formatDate(s.dt), completed, active }
  })
}

interface IpoDetailViewProps {
  stockId: string
  isLoggedIn: boolean
  defaultTab?: string
}

export function IpoDetailView({ stockId, isLoggedIn, defaultTab }: IpoDetailViewProps) {
  const ipoId = parseInt(stockId, 10)
  const router = useRouter()
  const initialTab = (TOP_TABS as readonly string[]).includes(defaultTab ?? '')
    ? (defaultTab as TopTab)
    : '상세정보'
  const [activeTopTab, setActiveTopTab] = useState<TopTab>(initialTab)

  useEffect(() => {
    const tab = (TOP_TABS as readonly string[]).includes(defaultTab ?? '')
      ? (defaultTab as TopTab)
      : '상세정보'
    setActiveTopTab(tab)
  }, [defaultTab])
  const [activeDetailTab, setActiveDetailTab] = useState<DetailTab>('공모정보')
  const [showComposer, setShowComposer] = useState(false)

  const { data: header } = useQuery({
    queryKey: ipoKeys.header(ipoId),
    queryFn: () => getIpoDetailHeaderBrowser(ipoId),
  })

  const { data: overview } = useQuery({
    queryKey: ipoKeys.overview(ipoId),
    queryFn: () => getIpoOverviewBrowser(ipoId),
  })

  const { data: analysis } = useQuery({
    queryKey: ipoKeys.analysis(ipoId),
    queryFn: () => getIpoAnalysisBrowser(ipoId),
  })

  const timeline = buildTimeline(header)

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      {/* 커스텀 헤더 */}
      <header className="flex shrink-0 items-center bg-white px-4 py-3">
        <button
          onClick={() => router.back()}
          className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <ChevronLeft className="size-5 text-slate-800" />
        </button>
        <h1 className="flex-1 text-center text-base font-semibold text-slate-900">
          공모주 상세
        </h1>
        <div className="size-8" />
      </header>

      {/* 상단 탭 */}
      <div className="flex shrink-0 border-b bg-white">
        {TOP_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTopTab(tab)
              router.replace(`/ipo/${ipoId}?tab=${encodeURIComponent(tab)}`, { scroll: false })
            }}
            className={cn(
              'flex-1 py-3 text-sm font-medium transition-colors',
              activeTopTab === tab
                ? 'border-b-2 border-blue-500 text-blue-500'
                : 'text-gray-400',
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* 스크롤 콘텐츠 */}
      <main className="scrollbar-hide flex-1 overflow-y-auto">
        {/* 회사 카드 — 모든 탭에서 공통 표시 */}
        <div className="bg-gray-50 p-4">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-gray-200">
                  <span className="text-sm font-bold text-gray-600">
                    {header?.companyName?.charAt(0) ?? ''}
                  </span>
                </div>
                <div>
                  <p className="text-base font-bold text-slate-900">
                    {header?.companyName ?? '—'}
                  </p>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="text-xs text-gray-500">{header?.stockCode ?? ''}</span>
                  </div>
                </div>
              </div>
            </div>

            {header?.sector && (
              <div className="mt-3 flex items-center gap-2">
                <span className="shrink-0 text-xs font-medium text-gray-400">업종</span>
                <span className="text-xs font-semibold text-slate-800">{header.sector}</span>
              </div>
            )}

            {/* 타임라인 — 상세정보 탭에서만 표시 */}
            {activeTopTab === '상세정보' && (
              <div className="relative mt-5">
                <div className="absolute inset-x-0 top-4 flex h-0.5 px-4">
                  {timeline.slice(0, -1).map((item, i) => (
                    <div
                      key={i}
                      className={cn(
                        'flex-1',
                        item.completed || item.active ? 'bg-blue-500' : 'bg-gray-200',
                      )}
                    />
                  ))}
                </div>
                <div className="relative flex justify-between">
                  {timeline.map((item) => (
                    <div key={item.step} className="flex flex-col items-center gap-2">
                      <div
                        className={cn(
                          'z-10 flex size-8 items-center justify-center rounded-full border-2',
                          item.completed || item.active
                            ? 'border-blue-500 bg-blue-500 text-white'
                            : 'border-gray-300 bg-white text-gray-400',
                        )}
                      >
                        {item.completed ? (
                          <Check className="size-3.5" strokeWidth={3} />
                        ) : (
                          <span className="text-xs font-semibold">{item.step}</span>
                        )}
                      </div>
                      <div className="flex flex-col items-center gap-0.5">
                        <span
                          className={cn(
                            'text-xs',
                            item.completed || item.active
                              ? 'font-medium text-blue-500'
                              : 'text-gray-400',
                          )}
                        >
                          {item.date}
                        </span>
                        <span
                          className={cn(
                            'text-xs',
                            item.completed || item.active
                              ? 'font-medium text-slate-700'
                              : 'text-gray-400',
                          )}
                        >
                          {item.label}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 상세정보 탭 콘텐츠 */}
        {activeTopTab === '상세정보' && (
          <div className="flex flex-col gap-3 p-4">
            {/* 하위 탭 — pill 토글 */}
            <div className="rounded-xl bg-gray-100 p-1">
              <div className="flex">
                {DETAIL_TABS.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveDetailTab(tab)}
                    className={cn(
                      'flex-1 rounded-lg py-2 text-sm font-medium transition-all',
                      activeDetailTab === tab
                        ? 'bg-blue-500 text-white shadow-sm'
                        : 'text-gray-400',
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {activeDetailTab === '공모정보' && (
              <div className="flex flex-col gap-3">

                {/* 공모개요 */}
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <div className="h-5 w-1 rounded-full bg-blue-500" />
                    <h3 className="text-sm font-semibold text-slate-800">공모개요</h3>
                  </div>
                  <div className="flex flex-col">
                    {[
                      {
                        label: '희망공모가',
                        value: overview?.hopePriceMin != null
                          ? `${overview.hopePriceMin.toLocaleString()} ~ ${overview.hopePriceMax?.toLocaleString()}원`
                          : '—',
                      },
                      {
                        label: '확정공모가',
                        value: overview?.finalPrice != null
                          ? `${overview.finalPrice.toLocaleString()}원`
                          : '—',
                      },
                      {
                        label: '총 공모주식 수',
                        value: overview?.totalShares != null
                          ? `${overview.totalShares.toLocaleString()} 주`
                          : '—',
                      },
                      {
                        label: '공모금액',
                        value: overview?.totalAmount != null
                          ? `약 ${Math.round(overview.totalAmount / 100_000_000)}억원`
                          : '—',
                      },
                      {
                        label: '최소청약주수',
                        value: overview?.minSubQty != null ? `${overview.minSubQty}주` : '—',
                      },
                      {
                        label: '최소청약증거금',
                        value: overview?.minMarginAmt != null
                          ? `${overview.minMarginAmt.toLocaleString()}원`
                          : '—',
                      },
                      {
                        label: '환매청구권',
                        value: overview?.putBackOption == null ? '—' : overview.putBackOption ? '있음' : '없음',
                      },
                    ].map(({ label, value }, i) => (
                      <div key={label}>
                        {i > 0 && <div className="h-px bg-gray-100" />}
                        <div className="flex items-center justify-between py-3">
                          <span className="text-sm text-gray-500">{label}</span>
                          <span className="text-sm font-semibold text-slate-900">{value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 수요예측 결과 */}
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <div className="h-5 w-1 rounded-full bg-blue-500" />
                    <h3 className="text-sm font-semibold text-slate-800">수요예측 결과</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">참여기관 수</p>
                      <p className="mt-1.5 text-base font-bold text-slate-900">
                        {overview?.instPartCnt != null ? `${overview.instPartCnt.toLocaleString()}곳` : '—'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">기관 경쟁률</p>
                      <p className="mt-1.5 text-base font-bold text-blue-500">
                        {overview?.instCompRate != null ? `${overview.instCompRate} : 1` : '—'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">의무보유 확약 비율</p>
                      <p className="mt-1.5 text-base font-bold text-slate-900">
                        {overview?.pledgeRate != null ? `${overview.pledgeRate}%` : '—'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">유통가능물량 비율</p>
                      <p className="mt-1.5 text-base font-bold text-slate-900">
                        {overview?.circulatingRate != null ? `${overview.circulatingRate}%` : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 주관사별 배정물량 */}
                {(overview?.brokerAllocations?.length ?? 0) > 0 && (
                  <div className="rounded-2xl bg-white p-4 shadow-sm">
                    <div className="mb-4 flex items-center gap-2">
                      <div className="h-5 w-1 rounded-full bg-blue-500" />
                      <h3 className="text-sm font-semibold text-slate-800">주관사별 배정물량</h3>
                    </div>
                    <div className="flex flex-col">
                      {overview!.brokerAllocations.map((broker, i) => {
                        const color = BROKER_COLORS[i % BROKER_COLORS.length]
                        return (
                          <div key={broker.brokerId}>
                            {i > 0 && <div className="h-px bg-gray-100" />}
                            <div className="flex items-center justify-between py-3">
                              <div className="flex items-center gap-3">
                                <div
                                  className={cn(
                                    'flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                                    color.bg,
                                    color.text,
                                  )}
                                >
                                  {broker.brokerName.charAt(0)}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-slate-800">{broker.brokerName}</p>
                                  <p className="text-xs text-gray-400">
                                    배정: {broker.allocatedQty != null ? `${broker.allocatedQty.toLocaleString()}주` : '—'}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-bold text-blue-500">
                                  {broker.competitionRate != null ? `${broker.competitionRate} : 1` : '—'}
                                </p>
                                <p className="text-xs text-gray-400">실시간 경쟁률</p>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

              </div>
            )}

            {activeDetailTab === '기업분석' && (
              <CompanyAnalysisTab isLoggedIn={isLoggedIn} analysis={analysis} />
            )}

            {activeDetailTab === '투자위험' && (
              <InvestmentRiskTab isLoggedIn={isLoggedIn} analysis={analysis} />
            )}
          </div>
        )}

        {/* 뉴스 탭 */}
        {activeTopTab === '뉴스' && (
          <Suspense fallback={<div className="py-8 text-center text-sm text-gray-400">불러오는 중...</div>}>
            <IpoNewsTab ipoId={ipoId} />
          </Suspense>
        )}

        {/* 커뮤니티 탭 */}
        {activeTopTab === '커뮤니티' && (
          <div className="pb-4">
            <Suspense fallback={<div className="py-8 text-center text-sm text-gray-400">불러오는 중...</div>}>
              <CommunityTab
                companyId={ipoId}
                isLoggedIn={isLoggedIn}
                stockName={header?.companyName ?? ''}
                showComposer={showComposer}
                onComposerChange={setShowComposer}
              />
            </Suspense>
          </div>
        )}
      </main>

      {/* FAB — 커뮤니티 탭 + 로그인 시에만 표시 */}
      {activeTopTab === '커뮤니티' && isLoggedIn && (
        <button
          onClick={() => setShowComposer(true)}
          className="absolute bottom-4 right-4 z-10 flex size-14 items-center justify-center rounded-full bg-blue-500 text-white shadow-lg transition-colors hover:bg-blue-600"
        >
          <Pencil className="size-5" />
        </button>
      )}
    </div>
  )
}
