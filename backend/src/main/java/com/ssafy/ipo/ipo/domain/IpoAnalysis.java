package com.ssafy.ipo.ipo.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import java.time.LocalDateTime;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class IpoAnalysis {

    // ipo_id가 PK이자 FK
    @Id
    private Integer ipoId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "ipo_id")
    private Ipo ipo;

    // RAG 요약 (DART 핵심 사업 요약)
    @Column(columnDefinition = "TEXT")
    private String prospectusSum;

    // LLM 분석 (재무제표 분석)
    @Column(columnDefinition = "TEXT")
    private String financeSummary;

    // AI 추천 등급 (추천/보통/위험)
    @Column(length = 10)
    private String aiRating;

    // AI 예상 수익금액
    private Integer predictRevenue;

    // RAG+LLM 위험 요인 분석
    @Column(columnDefinition = "TEXT")
    private String riskFactors;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
