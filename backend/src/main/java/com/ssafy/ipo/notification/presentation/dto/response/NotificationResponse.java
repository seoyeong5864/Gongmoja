package com.ssafy.ipo.notification.presentation.dto.response;

import com.ssafy.ipo.notification.domain.Notification;
import com.ssafy.ipo.notification.domain.SourceType;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 사용자 개별 알림 목록 조회를 위한 응답 DTO입니다.
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationResponse {
    private Integer notificationId;
    private String typeCode;
    private String title;
    private String content;
    private LocalDateTime sentAt;
    private Boolean isRead;
    private SourceType sourceType;
    private Integer sourceId;
    private Integer actorMemberId;

    public static NotificationResponse from(Notification notification) {
        return NotificationResponse.builder()
                .notificationId(notification.getId())
                .typeCode(notification.getType().getCode())
                .title(notification.getTitle())
                .content(notification.getContent())
                .sentAt(notification.getSentAt())
                .isRead(notification.getIsRead())
                .sourceType(notification.getSourceType())
                .sourceId(notification.getSourceId())
                .actorMemberId(notification.getActor() != null ? notification.getActor().getMemberId() : null)
                .build();
    }
}
