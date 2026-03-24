package com.ssafy.ipo.ipo.presentation.dto.response;

import com.ssafy.ipo.ipo.domain.CompanyFinance;
import com.ssafy.ipo.ipo.domain.IpoAnalysis;
import lombok.Builder;
import lombok.Getter;

import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class IpoAnalysisResponse {

    // 기업분석 탭
    private String prospectusSum;
    private String financeSummary;
    private List<AnnualFinancial> annualFinancials;

    // 투자위험 탭
    private String aiRating;
    private Integer predictRevenue;
    private String riskFactors;

    @Getter
    @Builder
    public static class AnnualFinancial {
        private Integer baseYear;
        private Long revenue;
        private Long opProfit;
    }

    public static IpoAnalysisResponse of(IpoAnalysis analysis, List<CompanyFinance> finances) {
        List<AnnualFinancial> annualFinancials = finances.stream()
                .map(cf -> AnnualFinancial.builder()
                        .baseYear(cf.getBaseYear())
                        .revenue(cf.getRevenue())
                        .opProfit(cf.getOpProfit())
                        .build())
                .collect(Collectors.toList());

        return IpoAnalysisResponse.builder()
                .prospectusSum(analysis.getProspectusSum())
                .financeSummary(analysis.getFinanceSummary())
                .annualFinancials(annualFinancials)
                .aiRating(analysis.getAiRating())
                .predictRevenue(analysis.getPredictRevenue())
                .riskFactors(analysis.getRiskFactors())
                .build();
    }
}
