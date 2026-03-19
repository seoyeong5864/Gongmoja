package com.ssafy.ipo.ipo.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class CompanyFinance {

    // 재무 PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(nullable = false)
    private Integer financeId;

    // 기업 FK
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    // 결산 연도 (예: 2024)
    @Column(nullable = false)
    private Integer baseYear;

    // 매출액
    @Column(nullable = false)
    private Long revenue;

    // 영업이익
    @Column(nullable = false)
    private Long opProfit;

    // 당기순이익
    @Column(nullable = false)
    private Long netIncome;
}
