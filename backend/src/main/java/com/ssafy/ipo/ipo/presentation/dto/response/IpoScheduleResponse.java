package com.ssafy.ipo.ipo.presentation.dto.response;

import com.ssafy.ipo.ipo.domain.Ipo;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Getter
@Builder
public class IpoScheduleResponse {
    private LocalDateTime today;
    private List<IpoData> ipoDatas;

    @Getter
    @Builder
    public static class IpoData {
        private Integer ipoId;
        private String companyName;
        private Integer hopePriceMin;
        private Integer hopePriceMax;
        private Integer finalPrice;
        private Integer minSubQty;
        private Integer minMarginAmt;
        private LocalDateTime subStartDate;
        private LocalDateTime subEndDate;
        private LocalDateTime listingDate;
        private LocalDateTime refundDate;
        private boolean bookmarked;
        private List<BrokerInfo> brokers;
    }

    @Getter
    @Builder
    public static class BrokerInfo {
        private String brokerName;
        private String brokerAddress;
        private String rateType; // "실시간 경쟁률" 또는 "예상 경쟁률"
        private BigDecimal rate;
    }

    public static IpoScheduleResponse of(List<Ipo> ipos, LocalDateTime today, Set<Integer> bookmarkedIpoIds) {
        List<IpoData> ipoDatas = ipos.stream()
                .map(ipo -> toIpoData(ipo, bookmarkedIpoIds))
                .sorted(Comparator.comparing(IpoData::isBookmarked).reversed())
                .collect(Collectors.toList());

        return IpoScheduleResponse.builder()
                .today(today)
                .ipoDatas(ipoDatas)
                .build();
    }

    private static IpoData toIpoData(Ipo ipo, Set<Integer> bookmarkedIpoIds) {
        boolean bookmarked = bookmarkedIpoIds.contains(ipo.getIpoId());

        List<BrokerInfo> brokerInfos = ipo.getIpoBrokers().stream()
                .map(ib -> {
                    String rateType = null;
                    BigDecimal rate = null;

                    if (ib.getRealTimeRate() != null) {
                        rateType = "실시간 경쟁률";
                        rate = ib.getRealTimeRate();
                    } else if (ib.getPredictRate() != null) {
                        rateType = "예상 경쟁률";
                        rate = ib.getPredictRate();
                    }

                    return BrokerInfo.builder()
                            .brokerName(ib.getBroker().getBrokerName())
                            .brokerAddress(ib.getBroker().getBrokerAddress())
                            .rateType(rateType)
                            .rate(rate)
                            .build();
                })
                .collect(Collectors.toList());

        return IpoData.builder()
                .ipoId(ipo.getIpoId())
                .companyName(ipo.getCompany().getCompanyName())
                .hopePriceMin(ipo.getHopePriceMin())
                .hopePriceMax(ipo.getHopePriceMax())
                .finalPrice(ipo.getFinalPrice())
                .minSubQty(ipo.getMinSubQty())
                .minMarginAmt(ipo.getMinMarginAmt())
                .subStartDate(ipo.getSubStartDt())
                .subEndDate(ipo.getSubEndDt())
                .listingDate(ipo.getListingDt())
                .refundDate(ipo.getRefundDt())
                .bookmarked(bookmarked)
                .brokers(brokerInfos)
                .build();
    }
}
