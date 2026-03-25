package com.ssafy.ipo.notification.domain;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

/**
 * 알림 소스 타입을 정의하는 Enum입니다.
 * IPO: 공모주 관련
 * POST: 게시글 관련
 * COMMENT: 댓글 관련
 */
@Getter
@RequiredArgsConstructor
public enum SourceType {
    IPO("IPO"),
    POST("POST"),
    COMMENT("COMMENT");

    private final String value;
}
