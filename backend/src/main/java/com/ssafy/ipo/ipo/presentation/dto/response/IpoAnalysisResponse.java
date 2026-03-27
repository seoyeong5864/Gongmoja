package com.ssafy.ipo.ipo.presentation.dto.response;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.ipo.ipo.domain.CompanyFinance;
import com.ssafy.ipo.ipo.domain.IpoAnalysis;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class IpoAnalysisResponse {

    // 기업분석 탭
    private ProspectusSum prospectusSum;
    private List<String> financeSummary;
    private List<AnnualFinancial> annualFinancials;

    // 투자위험 탭
    private String aiRating;
    private Integer predictRevenue;
    private RiskAnalysis riskFactors;

    @Getter
    @Setter
    @NoArgsConstructor
    public static class ProspectusSum {
        @JsonAlias("수익모델")
        private String businessModel;
        @JsonAlias("시장현황")
        private String marketStatus;
        @JsonAlias("핵심제품")
        private String coreProducts;
        @JsonAlias("종합의견")
        private String overallOpinion;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    public static class RiskAnalysis {
        @JsonAlias("종합의견")
        private String overallOpinion;
        @JsonAlias("핵심위험")
        private List<RiskItem> risks;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    public static class RiskItem {
        @JsonAlias("제목")
        private String title;
        @JsonAlias("내용")
        private String content;
    }

    @Getter
    @Builder
    public static class AnnualFinancial {
        private Integer baseYear;
        private Long revenue;
        private Long opProfit;
    }

    private static final ObjectMapper objectMapper = new ObjectMapper();

    public static IpoAnalysisResponse of(IpoAnalysis analysis, List<CompanyFinance> finances) {
        List<AnnualFinancial> annualFinancials = finances.stream()
                .map(cf -> AnnualFinancial.builder()
                        .baseYear(cf.getBaseYear())
                        .revenue(cf.getRevenue())
                        .opProfit(cf.getOpProfit())
                        .build())
                .collect(Collectors.toList());

        ProspectusSum prospectusSum = parseProspectusSum(analysis.getProspectusSum());

        return IpoAnalysisResponse.builder()
                .prospectusSum(prospectusSum)
                .financeSummary(parseFinanceSummary(analysis.getFinanceSummary()))
                .annualFinancials(annualFinancials)
                .aiRating(analysis.getAiRating())
                .predictRevenue(analysis.getPredictRevenue())
                .riskFactors(parseRiskFactors(analysis.getRiskFactors()))
                .build();
    }

    private static List<String> parseFinanceSummary(String json) {
        try {
            JsonNode node = objectMapper.readTree(json);
            return objectMapper.convertValue(node.get("핵심요약"), new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private static RiskAnalysis parseRiskFactors(String json) {
        try {
            return objectMapper.readValue(json, RiskAnalysis.class);
        } catch (Exception e) {
            return new RiskAnalysis();
        }
    }

    private static ProspectusSum parseProspectusSum(String json) {
        try {
            return objectMapper.readValue(json, ProspectusSum.class);
        } catch (Exception e) {
            return new ProspectusSum();
        }
    }
}
