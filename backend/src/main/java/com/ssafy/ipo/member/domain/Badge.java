package com.ssafy.ipo.member.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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
public class Badge {

    // 뱃지 PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(nullable = false)
    private Integer badgeId;

    // 뱃지 식별 코드 (예: PROFIT_TOP_10)
    @Column(nullable = false, length = 30, unique = true)
    private String code;

    // 뱃지 이름
    @Column(nullable = false, length = 20)
    private String name;

    // 뱃지 설명
    @Column(nullable = false, length = 100)
    private String description;

    // 뱃지 아이콘 이미지 URL
    @Column(nullable = false, length = 255)
    private String iconUrl;

    /**
     * 뱃지 목록
     * ──────────────────────────────────────────────────
     * ID | CODE               | 이름            | 조건
     * ──────────────────────────────────────────────────
     *  1 | LIGHT_SELLER       | 빛의 매도자      | 상장 당일 1분 이내 매도
     *  2 | PRO_SUBSCRIBER     | 프로청약러       | 3회 이상 청약 완료
     *  3 | FIRST_SUBSCRIPTION | 청약 인증 완료   | 1회 이상 청약 완료
     *  4 | MYDATA_CONNECTED   | MY data 연결     | MY 데이터 연결 완료
     */
}
