package com.ssafy.ipo.notification.presentation.dto.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * FCM 토큰을 저장 또는 업데이트하기 위한 요청 DTO입니다.
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class FcmTokenUpdateRequest {
    private String token;
}
