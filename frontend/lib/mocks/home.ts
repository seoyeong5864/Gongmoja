import type { IpoSchedule } from '@/types/ipo'
import type { PortfolioReport } from '@/types/portfolio'

export const mockPortfolio: PortfolioReport = {
  totalProfit: 420000,
  cumulativeReturn: 17.9,
  totalParticipation: 17,
  winRate: 71,
}

export const mockSchedules: IpoSchedule[] = [
  // 청약 D-Day (오렌지 테두리 카드)
  {
    stockId: 1,
    stockName: '코스모로보틱스',
    scheduleType: 'SUBSCRIPTION',
    dday: 0,
    isFavorite: true,
    isSubscriptionDday: true,
    offeringPrice: '22,000원',
    minSubscriptionAmount: 110000,
    minShares: 10,
    closingTime: '오늘 16:00',
    brokers: ['미래', '한국'],
    avgAllotment: [
      { brokerName: '미래', shares: 1.5 },
      { brokerName: '한국', shares: 1.3 },
    ],
  },
  // 청약 D-2
  {
    stockId: 2,
    stockName: '에이치알테크',
    scheduleType: 'SUBSCRIPTION',
    dday: 2,
    isFavorite: false,
    isSubscriptionDday: false,
    expectedOfferingPrice: '18,000 ~ 22,000원',
    isExpectedPrice: true,
    minSubscriptionAmount: 110000,
    minShares: 10,
    brokers: ['미래', '한국'],
    competitionRate: [{ brokerName: '미래', rate: 1200 }],
  },
  // 상장 D-DAY
  {
    stockId: 3,
    stockName: '에이치알테크',
    scheduleType: 'LISTING',
    dday: 0,
    isFavorite: false,
    listingDate: '2026-03-18',
    offeringPrice: '45,000원',
    brokers: ['KB', '신한'],
    competitionRate: [
      { brokerName: 'KB', rate: 1540 },
      { brokerName: '신한', rate: 1520 },
    ],
  },
  // 상장 D-3
  {
    stockId: 4,
    stockName: '그린에너지솔루션',
    scheduleType: 'LISTING',
    dday: 3,
    isFavorite: true,
    listingDate: '2026-03-21',
    offeringPrice: '22,000원',
    brokers: ['NH'],
    competitionRate: [{ brokerName: 'NH', rate: 1100 }],
  },
  // 환불 D-DAY
  {
    stockId: 5,
    stockName: '바이오셀렉트',
    scheduleType: 'REFUND',
    dday: 0,
    isFavorite: false,
    refundDate: '2026-03-18',
    allotmentResult: '배정완료',
    brokers: ['NH', '상성'],
  },
  // 환불 D-1
  {
    stockId: 6,
    stockName: '엔터프라이즈플러스',
    scheduleType: 'REFUND',
    dday: 1,
    isFavorite: false,
    refundDate: '2026-03-19',
    allotmentResult: '배정완료',
    brokers: ['NH'],
  },
]
