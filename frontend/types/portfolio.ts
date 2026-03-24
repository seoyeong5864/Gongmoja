export interface PortfolioReport {
  totalProfit: number // 총수익 (원)
  totalProfitRate: number // 누적 수익률 (%)
  totalParticipationCount: number // 총 참여 횟수
  winRate: number // 승률 (%)
}

/** GET /api/portfolio/summery */
export interface PortfolioSummary {
  totalProfit: number
  cumulativeReturn: number
  totalParticipation: number
  winRate: number
}

/** GET /api/portfolio/owned */
export interface OwnedIpo {
  ipoId: number
  companyName: string
  expectedProfit: number       // 예상 수익금
  expectedReturnRate: number   // 예상 수익률 (%)
  ipoPrice: number             // 공모가
  currentPrice: number         // 현재가
  allocatedQty: number         // 배정 주수
}

/** GET /api/portfolio/realized */
export interface RealizedIpo {
  ipoId: number
  companyName: string
  realizedProfit: number       // 실현 수익금
  realizedReturnRate: number   // 실현 수익률 (%)
  ipoPrice: number             // 공모가
  sellPrice: number            // 매도가
  allocatedQty: number         // 배정 주수
}

/** GET /api/portfolio/hostory */
export interface MonthlyHistory {
  month: number                // 1~12
  participationCount: number   // 참여 횟수
}
