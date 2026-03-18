export type ScheduleType = 'SUBSCRIPTION' | 'LISTING' | 'REFUND'

export interface BrokerCompetition {
  brokerName: string
  rate: number
}

export interface AvgAllotment {
  brokerName: string
  shares: number
}

export interface IpoSchedule {
  stockId: number
  stockName: string
  scheduleType: ScheduleType
  dday: number // 0 = 오늘, 양수 = 남은 일수
  isFavorite: boolean
  brokers: string[] // 증권사 이름 목록

  // SUBSCRIPTION 공통
  isSubscriptionDday?: boolean
  minSubscriptionAmount?: number
  minShares?: number // 최소 청약 주수 (예: 10주)

  // SUBSCRIPTION d-day 전용
  offeringPrice?: string // 확정 공모가
  closingTime?: string // 청약마감 시간
  avgAllotment?: AvgAllotment[] // 증권사별 평균 배정 (예: 미래 1.5주)

  // SUBSCRIPTION non-d-day 전용
  expectedOfferingPrice?: string // 희망 공모가
  isExpectedPrice?: boolean
  competitionRate?: BrokerCompetition[] // 기관별 경쟁률

  // LISTING 전용
  listingDate?: string // 상장일 (YYYY-MM-DD)

  // REFUND 전용
  refundDate?: string // 환불일 (YYYY-MM-DD)
  allotmentResult?: string // 배정 결과
}
