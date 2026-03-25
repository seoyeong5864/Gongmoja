package com.ssafy.ipo.portfolio.presentation.dto;

import java.math.BigDecimal;
import java.util.List;

public record PortfolioHistoryResponse(
        List<MonthlyHistory> monthlyHistory
) {

    public record MonthlyHistory(
            int month,
            BigDecimal profitRate,
            int participationCount
    ) {
    }
}
