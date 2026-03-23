package com.ssafy.ipo.ipo.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class Ipo {

    // 공모주 PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(nullable = false)
    private Integer ipoId;

    // 기업 FK
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    // 수요예측 시작일
    private LocalDateTime dfStartDt;

    // 수요예측 종료일
    private LocalDateTime dfEndDt;

    // 청약 시작일
    private LocalDateTime subStartDt;

    // 청약 종료일
    private LocalDateTime subEndDt;

    // 환불일
    private LocalDateTime refundDt;

    // 상장일
    private LocalDateTime listingDt;

    // 희망 공모가 하한
    private Integer hopePriceMin;

    // 희망 공모가 상한
    private Integer hopePriceMax;

    // 확정 공모가
    private Integer finalPrice;

    // 총 공모 주식수
    private Long totalShares;

    // 총 공모 금액
    private Long totalAmount;

    // 최소 청약 수량
    private Integer minSubQty;

    // 최소 청약 증거금
    private Integer minMarginAmt;

    // 상장일 시초가
    private Integer initialOpenPrice;

    // 상장일 최고가
    private Integer initialHighPrice;

    // 상장일 종가
    private Integer initialClosePrice;

    // 환매청구권 여부 (true: 있음, false: 없음)
    private Boolean putBackOption;

    // 기관 참여 건수
    private Integer instPartCnt;

    // 기관 경쟁률
    @Column(precision = 8, scale = 2)
    private BigDecimal instCompRate;

    // 의무보유 확약 비율(%)
    @Column(precision = 5, scale = 2)
    private BigDecimal pledgeRate;

    // 유통가능물량 비율(%)
    @Column(precision = 5, scale = 2)
    private BigDecimal circulatingRate;

    // 구주매출 비율(%)
    @Column(precision = 5, scale = 2)
    private BigDecimal oldShareRatio;

    // 공모 상태 (SCHEDULED / IN_PROGRESS / COMPLETED / CANCELED)
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private IpoStatus status = IpoStatus.SCHEDULED;

    @OneToMany(mappedBy = "ipo", fetch = FetchType.LAZY)
    @Builder.Default
    private List<IpoBroker> ipoBrokers = new ArrayList<>();

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
