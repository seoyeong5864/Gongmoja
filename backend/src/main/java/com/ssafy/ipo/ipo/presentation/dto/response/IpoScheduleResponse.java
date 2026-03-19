package com.ssafy.ipo.ipo.presentation.dto.response;

import com.ssafy.ipo.ipo.domain.Ipo;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Getter
@Builder
public class IpoScheduleResponse {
    private Integer ipoId;
    private String companyName;
    private LocalDateTime dfStartDt;
    private LocalDateTime dfEndDt;
    private LocalDateTime subStartDt;
    private LocalDateTime subEndDt;
    private LocalDateTime refundDt;
    private LocalDateTime listingDt;
    private Integer hopePriceMin;
    private Integer hopePriceMax;
    private Integer finalPrice;
    private Integer minSubQty;
    private Integer minMarginAmt;
    private String status;
    private String scheduleType;
    private String dDay;
    private List<BrokerInfo> brokers;

    @Getter
    @Builder
    public static class BrokerInfo {
        private String brokerName;
        private String rateType; // "실시간 균등 경쟁률" 또는 "예상 균등 경쟁률"
        private BigDecimal rate;
    }

    public static List<IpoScheduleResponse> listOf(Ipo ipo, LocalDate today, LocalDateTime startOfWeek,
            LocalDateTime endOfWeek) {
        List<IpoScheduleResponse> responses = new ArrayList<>();

        // 1. 청약
        if (isWithinWeek(ipo.getSubStartDt(), startOfWeek, endOfWeek)
                || isWithinWeek(ipo.getSubEndDt(), startOfWeek, endOfWeek)) {
            String dDayStr = calculateSubscriptionDday(
                    ipo.getSubStartDt() != null ? ipo.getSubStartDt().toLocalDate() : null,
                    ipo.getSubEndDt() != null ? ipo.getSubEndDt().toLocalDate() : null,
                    today);
            responses.add(createResponse(ipo, "청약", dDayStr));
        }

        // 2. 환불
        if (isWithinWeek(ipo.getRefundDt(), startOfWeek, endOfWeek)) {
            String dDayStr = calculateSingleDday(
                    ipo.getRefundDt() != null ? ipo.getRefundDt().toLocalDate() : null,
                    today);
            responses.add(createResponse(ipo, "환불", dDayStr));
        }

        // 3. 상장
        if (isWithinWeek(ipo.getListingDt(), startOfWeek, endOfWeek)) {
            String dDayStr = calculateSingleDday(
                    ipo.getListingDt() != null ? ipo.getListingDt().toLocalDate() : null,
                    today);
            responses.add(createResponse(ipo, "상장", dDayStr));
        }

        return responses;
    }

    private static IpoScheduleResponse createResponse(Ipo ipo, String scheduleType, String dDay) {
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
                            .rateType(rateType)
                            .rate(rate)
                            .build();
                })
                .collect(Collectors.toList());

        return IpoScheduleResponse.builder()
                .ipoId(ipo.getIpoId())
                .companyName(ipo.getCompany().getCompanyName())
                .dfStartDt(ipo.getDfStartDt())
                .dfEndDt(ipo.getDfEndDt())
                .subStartDt(ipo.getSubStartDt())
                .subEndDt(ipo.getSubEndDt())
                .refundDt(ipo.getRefundDt())
                .listingDt(ipo.getListingDt())
                .hopePriceMin(ipo.getHopePriceMin())
                .hopePriceMax(ipo.getHopePriceMax())
                .finalPrice(ipo.getFinalPrice())
                .minSubQty(ipo.getMinSubQty())
                .minMarginAmt(ipo.getMinMarginAmt())
                .status(ipo.getStatus().name())
                .scheduleType(scheduleType)
                .dDay(dDay)
                .brokers(brokerInfos)
                .build();
    }

    private static boolean isWithinWeek(LocalDateTime target, LocalDateTime start, LocalDateTime end) {
        if (target == null)
            return false;
        return !target.isBefore(start) && !target.isAfter(end);
    }

    private static String calculateSubscriptionDday(LocalDate subStart, LocalDate subEnd, LocalDate today) {
        if (subStart == null || subEnd == null)
            return "";
        if (!today.isBefore(subStart) && !today.isAfter(subEnd)) {
            return "D-DAY"; // 청약 기간 내
        } else if (today.isBefore(subStart)) {
            long daysBetween = ChronoUnit.DAYS.between(today, subStart);
            return "D-" + daysBetween;
        } else {
            long daysBetween = ChronoUnit.DAYS.between(subEnd, today);
            return "D+" + daysBetween;
        }
    }

    private static String calculateSingleDday(LocalDate targetDate, LocalDate today) {
        if (targetDate == null)
            return "";
        long daysBetween = ChronoUnit.DAYS.between(today, targetDate);
        if (daysBetween > 0) {
            return "D-" + daysBetween;
        } else if (daysBetween == 0) {
            return "D-DAY";
        } else {
            return "D+" + Math.abs(daysBetween);
        }
    }
}
