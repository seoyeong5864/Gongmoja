package com.ssafy.ipo.notification.presentation.dto.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 알림 수신 설정을 수정하기 위한 요청 DTO입니다.
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class NotificationSettingUpdateRequest {
    private Boolean ipoAll;
    private Boolean ipoWatchlist;
    private Boolean ipoSubscriptionDay;
    private Boolean ipoListingDayBefore;
    private Boolean ipoListing30minBefore;
    private Boolean comment;
    private Boolean mention;
}
