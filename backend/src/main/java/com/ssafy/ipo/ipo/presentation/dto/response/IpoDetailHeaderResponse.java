package com.ssafy.ipo.ipo.presentation.dto.response;

import com.ssafy.ipo.ipo.domain.Ipo;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.Set;

@Getter
@Builder
public class IpoDetailHeaderResponse {

    private Integer ipoId;
    private String companyName;
    private String stockCode;
    private String sector;
    private boolean isBookmarked;

    // 타임라인
    private LocalDateTime dfStartDt;
    private LocalDateTime dfEndDt;
    private LocalDateTime subStartDt;
    private LocalDateTime subEndDt;
    private LocalDateTime refundDt;
    private LocalDateTime listingDt;

    public static IpoDetailHeaderResponse of(Ipo ipo, Set<Integer> bookmarkedIpoIds) {
        return IpoDetailHeaderResponse.builder()
                .ipoId(ipo.getIpoId())
                .companyName(ipo.getCompany().getCompanyName())
                .stockCode(ipo.getCompany().getStockCode())
                .sector(ipo.getCompany().getSector())
                .isBookmarked(bookmarkedIpoIds.contains(ipo.getIpoId()))
                .dfStartDt(ipo.getDfStartDt())
                .dfEndDt(ipo.getDfEndDt())
                .subStartDt(ipo.getSubStartDt())
                .subEndDt(ipo.getSubEndDt())
                .refundDt(ipo.getRefundDt())
                .listingDt(ipo.getListingDt())
                .build();
    }
}
