export interface PortfolioReport {
  totalProfit: number // 총수익 (원)
  totalProfitRate: number // 누적 수익률 (%)
  totalParticipationCount: number // 총 참여 횟수
  winRate: number // 승률 (%)
}

/** GET /portfolio/owned → result.ownedSubscriptions */
export interface OwnedIpo {
  ipoId: number
  companyName: string
  expectedProfit: number // 예상 수익금
  profitRate: number // 예상 수익률 (%)
  offeringPrice: number // 공모가
  currentPrice: number // 현재가
  allocationQuantity: number // 배정 주수
}

/** GET /portfolio/realized → result.realizedSubscriptions */
export interface RealizedIpo {
  ipoId: number
  companyName: string
  realizedProfit: number // 실현 수익금
  profitRate: number // 실현 수익률 (%)
  offeringPrice: number // 공모가
  sellingPrice: number // 매도가
  allocationQuantity: number // 배정 주수
}

/** GET /portfolio/history → result.monthlyHistory */
export interface MonthlyHistory {
  month: number // 1~12
  profitRate: number // 해당 월 평균 수익률 (%)
  participationCount: number // 참여 횟수
}
