export interface BrokerInfo {
  brokerName: string
  brokerAddress: string
  rateType: string
  rate: number
}

export interface IpoItem {
  ipoId: number
  companyName: string
  hopePriceMin: number
  hopePriceMax: number
  finalPrice: number | null // 확정공모가 (미확정 시 null)
  minSubQty: number
  minMarginAmt: number
  subStartDate: string
  subEndDate: string
  listingDate: string | null
  refundDate: string | null
  bookmarked: boolean
  brokers: BrokerInfo[]
}

export type ScheduleType = 'SUBSCRIPTION' | 'LISTING' | 'REFUND'
export type FilterType = '전체' | '청약' | '상장' | '환불' | '즐겨찾기'

// /api/ipo/weekly, /api/ipo/schedule/monthly 공통 result 타입
export interface IpoScheduleResult {
  today: string    // 서버 기준 오늘 "YYYY-MM-DDTHH:mm:ss"
  ipoDatas: IpoItem[]
}

// GET /ipo/{ipoId}
export interface IpoDetailHeader {
  ipoId: number
  companyName: string
  stockCode: string
  sector: string
  bookmarked: boolean
  dfStartDt: string | null
  dfEndDt: string | null
  subStartDt: string | null
  subEndDt: string | null
  refundDt: string | null
  listingDt: string | null
}

// GET /ipo/{ipoId}/info
export interface BrokerAllocation {
  brokerId: number
  brokerName: string
  allocatedQty: number | null
  competitionRate: number | null
  competitionRateLabel: string
}

export interface IpoOverview {
  hopePriceMin: number | null
  hopePriceMax: number | null
  finalPrice: number | null
  totalShares: number | null
  totalAmount: number | null
  minSubQty: number | null
  minMarginAmt: number | null
  putBackOption: boolean | null
  instPartCnt: number | null
  instCompRate: number | null
  pledgeRate: number | null
  circulatingRate: number | null
  brokerAllocations: BrokerAllocation[]
}

// GET /ipo/{ipoId}/analysis
export interface AnnualFinancial {
  baseYear: number
  revenue: number | null
  opProfit: number | null
}

export interface ProspectusSum {
  businessModel: string | null
  marketStatus: string | null
  coreProducts: string | null
}

export interface RiskFactorItem {
  title: string
  content: string
}

export interface RiskFactors {
  overallOpinion: string | null
  risks: RiskFactorItem[]
}

export interface IpoAnalysis {
  prospectusSum: ProspectusSum | null
  financeSummary: string[] | null
  annualFinancials: AnnualFinancial[]
  aiRating: string | null
  predictRevenue: number | null
  riskFactors: RiskFactors | null
}
