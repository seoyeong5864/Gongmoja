import type { IpoScheduleResult } from '@/types/ipo'
import type { PortfolioReport, OwnedIpo, RealizedIpo, MonthlyHistory } from '@/types/portfolio'

export const mockPortfolio: PortfolioReport = {
  totalProfit: 420000,
  totalProfitRate: 17.9,
  totalParticipationCount: 17,
  winRate: 71,
}

const weeklyIpoDatas: IpoScheduleResult['ipoDatas'] = [
  // 청약 D-DAY (subEndDate = 오늘 03-23)
  {
    ipoId: 1,
    companyName: '코스모로보틱스',
    hopePriceMin: 20000,
    hopePriceMax: 24000,
    finalPrice: 22000,
    minSubQty: 10,
    minMarginAmt: 110000,
    subStartDate: '2026-03-22T00:00:00',
    subEndDate: '2026-03-23T00:00:00',
    listingDate: '2026-03-27T00:00:00',
    refundDate: '2026-03-26T00:00:00',
    bookmarked: true,
    brokers: [
      { brokerName: '미래에셋', brokerAddress: 'https://securities.miraeasset.com', rateType: '실시간 경쟁률', rate: 1200.5 },
      { brokerName: '한국투자', brokerAddress: 'https://securities.koreainvestment.com', rateType: '실시간 경쟁률', rate: 1150.3 },
    ],
  },
  // 청약 D+2 (subStartDate = 03-25)
  {
    ipoId: 2,
    companyName: '에이치알테크',
    hopePriceMin: 18000,
    hopePriceMax: 22000,
    finalPrice: null,
    minSubQty: 10,
    minMarginAmt: 110000,
    subStartDate: '2026-03-25T00:00:00',
    subEndDate: '2026-03-26T00:00:00',
    listingDate: '2026-03-31T00:00:00',
    refundDate: '2026-03-28T00:00:00',
    bookmarked: false,
    brokers: [
      { brokerName: '미래에셋', brokerAddress: 'https://securities.miraeasset.com', rateType: '실시간 경쟁률', rate: 1200.0 },
    ],
  },
  // 상장 D-DAY (listingDate = 오늘 03-23)
  {
    ipoId: 3,
    companyName: '에코바이오홀딩스',
    hopePriceMin: 12000,
    hopePriceMax: 14000,
    finalPrice: 13000,
    minSubQty: 10,
    minMarginAmt: 65000,
    subStartDate: '2026-03-18T00:00:00',
    subEndDate: '2026-03-19T00:00:00',
    listingDate: '2026-03-23T00:00:00',
    refundDate: '2026-03-21T00:00:00',
    bookmarked: false,
    brokers: [
      { brokerName: '미래에셋', brokerAddress: 'https://securities.miraeasset.com', rateType: '실시간 경쟁률', rate: 243.5 },
      { brokerName: '한국투자', brokerAddress: 'https://securities.koreainvestment.com', rateType: '실시간 경쟁률', rate: 187.2 },
    ],
  },
  // 상장 D+3 (listingDate = 03-26)
  {
    ipoId: 4,
    companyName: '그린에너지솔루션',
    hopePriceMin: 20000,
    hopePriceMax: 24000,
    finalPrice: 22000,
    minSubQty: 10,
    minMarginAmt: 110000,
    subStartDate: '2026-03-19T00:00:00',
    subEndDate: '2026-03-20T00:00:00',
    listingDate: '2026-03-26T00:00:00',
    refundDate: '2026-03-24T00:00:00',
    bookmarked: true,
    brokers: [
      { brokerName: 'NH투자', brokerAddress: 'https://nhqv.com', rateType: '실시간 경쟁률', rate: 1100.0 },
    ],
  },
  // 환불 D-DAY (refundDate = 오늘 03-23)
  {
    ipoId: 5,
    companyName: '바이오셀렉트',
    hopePriceMin: 15000,
    hopePriceMax: 18000,
    finalPrice: 16000,
    minSubQty: 10,
    minMarginAmt: 80000,
    subStartDate: '2026-03-17T00:00:00',
    subEndDate: '2026-03-18T00:00:00',
    listingDate: '2026-03-24T00:00:00',
    refundDate: '2026-03-23T00:00:00',
    bookmarked: false,
    brokers: [
      { brokerName: 'NH투자', brokerAddress: 'https://nhqv.com', rateType: '실시간 경쟁률', rate: 850.0 },
      { brokerName: '삼성증권', brokerAddress: 'https://www.samsungpop.com', rateType: '실시간 경쟁률', rate: 920.0 },
    ],
  },
]

const monthlyExtraIpoDatas: IpoScheduleResult['ipoDatas'] = [
  {
    ipoId: 6,
    companyName: '엔터프라이즈플러스',
    hopePriceMin: 8000,
    hopePriceMax: 10000,
    finalPrice: 9000,
    minSubQty: 20,
    minMarginAmt: 90000,
    subStartDate: '2026-03-04T00:00:00',
    subEndDate: '2026-03-05T00:00:00',
    listingDate: '2026-03-11T00:00:00',
    refundDate: '2026-03-07T00:00:00',
    bookmarked: false,
    brokers: [
      { brokerName: 'KB증권', brokerAddress: '', rateType: '실시간 경쟁률', rate: 532.0 },
    ],
  },
  {
    ipoId: 7,
    companyName: '공모테크',
    hopePriceMin: 22000,
    hopePriceMax: 26000,
    finalPrice: 25000,
    minSubQty: 10,
    minMarginAmt: 125000,
    subStartDate: '2026-03-04T00:00:00',
    subEndDate: '2026-03-05T00:00:00',
    listingDate: '2026-03-11T00:00:00',
    refundDate: '2026-03-07T00:00:00',
    bookmarked: true,
    brokers: [
      { brokerName: '신한투자', brokerAddress: '', rateType: '실시간 경쟁률', rate: 1450.0 },
      { brokerName: 'KB증권', brokerAddress: '', rateType: '실시간 경쟁률', rate: 1380.0 },
    ],
  },
  {
    ipoId: 8,
    companyName: '스마트모빌리티',
    hopePriceMin: 30000,
    hopePriceMax: 35000,
    finalPrice: null,
    minSubQty: 10,
    minMarginAmt: 175000,
    subStartDate: '2026-03-14T00:00:00',
    subEndDate: '2026-03-18T00:00:00',
    listingDate: '2026-03-25T00:00:00',
    refundDate: '2026-03-20T00:00:00',
    bookmarked: false,
    brokers: [
      { brokerName: '미래에셋', brokerAddress: '', rateType: '실시간 경쟁률', rate: 890.0 },
    ],
  },
]

// MSW 핸들러용 IpoScheduleResult 형태 목 데이터
export const mockWeeklySchedules: IpoScheduleResult = {
  today: '2026-03-23T00:00:00',
  ipoDatas: weeklyIpoDatas,
}

export const mockMonthlySchedules: IpoScheduleResult = {
  today: '2026-03-23T00:00:00',
  ipoDatas: [...weeklyIpoDatas, ...monthlyExtraIpoDatas],
}

// ── 포트폴리오 페이지용 mock 데이터 ──

export const mockOwnedIpos: OwnedIpo[] = [
  {
    ipoId: 1,
    companyName: '에이아이봇 (AI Bot)',
    expectedProfit: 9020,
    profitRate: 20,
    offeringPrice: 11000,
    currentPrice: 17040,
    allocationQuantity: 2,
  },
]

export const mockRealizedIpos: RealizedIpo[] = [
  {
    ipoId: 2,
    companyName: '반도체시스템즈',
    realizedProfit: 10080,
    profitRate: 42,
    offeringPrice: 12000,
    sellingPrice: 17040,
    allocationQuantity: 2,
  },
  {
    ipoId: 3,
    companyName: '바이오로직스',
    realizedProfit: -2500,
    profitRate: -5,
    offeringPrice: 50000,
    sellingPrice: 47500,
    allocationQuantity: 1,
  },
]

export const mockMonthlyHistory: MonthlyHistory[] = [
  { month: 1, profitRate: 12.5, participationCount: 2 },
  { month: 2, profitRate: 8.3, participationCount: 3 },
  { month: 3, profitRate: 17.9, participationCount: 5 },
  { month: 4, profitRate: 5.1, participationCount: 3 },
  { month: 5, profitRate: 22.4, participationCount: 4 },
  { month: 6, profitRate: -3.2, participationCount: 1 },
]

