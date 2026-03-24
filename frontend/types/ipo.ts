export interface BrokerInfo {
  brokerName: string
  brokerAddress: string
  rateType: string
  rate: number
}

export interface IpoItem {
  ipoId: number
  companyName: string
  currentDate: string       // "2026-03-18T00:00:00"
  hopePriceMin: number
  hopePriceMax: number
  finalPrice: number | null // 확정공모가 (미확정 시 null)
  minSubQty: number
  minMarginAmt: number
  subStartDate: string
  subEndDate: string
  listingDate: string
  refundDate: string
  bookmarked: boolean
  brokers: BrokerInfo[]
}

export type ScheduleType = 'SUBSCRIPTION' | 'LISTING' | 'REFUND'
export type FilterType = '전체' | '청약' | '상장' | '환불' | '즐겨찾기'

// /api/ipo/weekly, /api/ipo/schedule/monthly 공통 result 타입
export interface IpoScheduleResult {
  today: string    // 서버 기준 오늘 "YYYY-MM-DDTHH:mm:ss"
  ipoDatas: Omit<IpoItem, 'currentDate'>[]
}
