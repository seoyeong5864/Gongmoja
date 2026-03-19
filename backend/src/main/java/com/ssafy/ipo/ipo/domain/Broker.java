package com.ssafy.ipo.ipo.domain;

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
public class Broker {

    // 증권사 PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(nullable = false)
    private Byte brokerId;

    // 증권사 이름
    @Column(nullable = false, length = 10)
    private String brokerName;

    // 증권사 고유 코드 (UNIQUE)
    @Column(nullable = false, length = 5, unique = true)
    private String brokerCode;

    // 증권사 주소
    @Column(nullable = false, length = 500)
    private String brokerAddress;
}
