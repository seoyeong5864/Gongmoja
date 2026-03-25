package com.ssafy.ipo.portfolio.presentation.dto;

import java.math.BigDecimal;

public record PortfolioSummaryResponse(
        int totalProfit,
        BigDecimal totalProfitRate,
        int totalParticipationCount,
        BigDecimal winRate
) {
}
