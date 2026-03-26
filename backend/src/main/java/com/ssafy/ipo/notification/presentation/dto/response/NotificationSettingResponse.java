package com.ssafy.ipo.notification.presentation.dto.response;

import com.ssafy.ipo.notification.domain.NotificationSetting;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 알림 설정 정보를 반환하기 위한 응답 DTO입니다.
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationSettingResponse {
    private Boolean ipoAll;
    private Boolean ipoWatchlist;
    private Boolean ipoSubscriptionDay;
    private Boolean ipoListingDayBefore;
    private Boolean ipoListing30minBefore;
    private Boolean comment;
    private Boolean mention;
    private LocalDateTime updatedAt;

    public static NotificationSettingResponse from(NotificationSetting setting) {
        return NotificationSettingResponse.builder()
                .ipoAll(setting.getIpoAll())
                .ipoWatchlist(setting.getIpoWatchlist())
                .ipoSubscriptionDay(setting.getIpoSubscriptionDay())
                .ipoListingDayBefore(setting.getIpoListingDayBefore())
                .ipoListing30minBefore(setting.getIpoListing30minBefore())
                .comment(setting.getComment())
                .mention(setting.getMention())
                .updatedAt(setting.getUpdatedAt())
                .build();
    }
}
