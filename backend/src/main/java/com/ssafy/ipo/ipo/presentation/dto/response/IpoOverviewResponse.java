package com.ssafy.ipo.ipo.presentation.dto.response;

import com.ssafy.ipo.ipo.domain.Ipo;
import com.ssafy.ipo.ipo.domain.IpoBroker;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class IpoOverviewResponse {

    // 공모개요
    private Integer hopePriceMin;
    private Integer hopePriceMax;
    private Integer finalPrice;
    private Long totalShares;
    private Long totalAmount;
    private Integer minSubQty;
    private Integer minMarginAmt;
    private Boolean putBackOption;

    // 수요예측 결과
    private Integer instPartCnt;
    private BigDecimal instCompRate;
    private BigDecimal pledgeRate;
    private BigDecimal circulatingRate;

    // 주관사별 배정물량
    private List<BrokerAllocationInfo> brokerAllocations;

    @Getter
    @Builder
    public static class BrokerAllocationInfo {
        private Byte brokerId;
        private String brokerName;
        private Integer allocatedQty;
        private BigDecimal competitionRate;
        private String competitionRateLabel;
    }

    public static IpoOverviewResponse from(Ipo ipo) {
        List<BrokerAllocationInfo> brokerAllocations = ipo.getIpoBrokers().stream()
                .map(IpoOverviewResponse::toBrokerAllocationInfo)
                .collect(Collectors.toList());

        return IpoOverviewResponse.builder()
                .hopePriceMin(ipo.getHopePriceMin())
                .hopePriceMax(ipo.getHopePriceMax())
                .finalPrice(ipo.getFinalPrice())
                .totalShares(ipo.getTotalShares())
                .totalAmount(ipo.getTotalAmount())
                .minSubQty(ipo.getMinSubQty())
                .minMarginAmt(ipo.getMinMarginAmt())
                .putBackOption(ipo.getPutBackOption())
                .instPartCnt(ipo.getInstPartCnt())
                .instCompRate(ipo.getInstCompRate())
                .pledgeRate(ipo.getPledgeRate())
                .circulatingRate(ipo.getCirculatingRate())
                .brokerAllocations(brokerAllocations)
                .build();
    }

    private static BrokerAllocationInfo toBrokerAllocationInfo(IpoBroker ib) {
        boolean hasRealTime = ib.getRealTimeRate() != null;
        return BrokerAllocationInfo.builder()
                .brokerId(ib.getBroker().getBrokerId())
                .brokerName(ib.getBroker().getBrokerName())
                .allocatedQty(ib.getAllocatedQty())
                .competitionRate(hasRealTime ? ib.getRealTimeRate() : ib.getPredictRate())
                .competitionRateLabel(hasRealTime ? "실시간 경쟁률" : "예상 경쟁률")
                .build();
    }
}
