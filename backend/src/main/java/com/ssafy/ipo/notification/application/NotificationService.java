package com.ssafy.ipo.notification.application;

import com.ssafy.ipo.common.presentation.response.exception.GeneralException;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
import com.ssafy.ipo.member.domain.Member;
import com.ssafy.ipo.member.domain.MemberRepository;
import com.ssafy.ipo.notification.domain.FcmToken;
import com.ssafy.ipo.notification.domain.Notification;
import com.ssafy.ipo.notification.domain.NotificationSetting;
import com.ssafy.ipo.notification.infrastructure.FcmTokenRepository;
import com.ssafy.ipo.notification.infrastructure.NotificationRepository;
import com.ssafy.ipo.notification.infrastructure.NotificationSettingRepository;
import com.ssafy.ipo.notification.infrastructure.NotificationTypeRepository;
import com.ssafy.ipo.notification.presentation.dto.request.FcmTokenUpdateRequest;
import com.ssafy.ipo.notification.presentation.dto.request.NotificationSettingUpdateRequest;
import com.ssafy.ipo.notification.presentation.dto.response.NotificationResponse;
import com.ssafy.ipo.notification.presentation.dto.response.NotificationSettingResponse;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 알림 관련 비즈니스 로직을 처리하는 서비스입니다.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationSettingRepository notificationSettingRepository;
    private final FcmTokenRepository fcmTokenRepository;
    private final MemberRepository memberRepository;
    private final NotificationTypeRepository notificationTypeRepository;
    private final FcmService fcmService;

    /**
     * 알림을 전송하고 저장합니다. (설정 확인 후)
     */
    @Transactional
    public void sendNotification(Integer receiverId, Integer actorId, String typeCode,
                                 com.ssafy.ipo.notification.domain.SourceType sourceType, Integer sourceId,
                                 String title, String content) {
        
        // 1. 알림 설정 확인
        NotificationSetting setting = notificationSettingRepository.findById(receiverId)
                .orElseGet(() -> {
                    Member member = memberRepository.findById(receiverId)
                            .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));
                    return notificationSettingRepository.save(NotificationSetting.builder()
                            .member(member)
                            .build());
                });

        // 타입별 설정 체크 (예: COMMENT 타입이면 setting.getComment() 확인)
        boolean isEnabled = checkSettingEnabled(setting, typeCode);
        if (!isEnabled) return;

        // 2. 알림 내역 저장
        Member receiver = setting.getMember();
        Member actor = actorId != null ? memberRepository.findById(actorId).orElse(null) : null;
        com.ssafy.ipo.notification.domain.NotificationType type = notificationTypeRepository.findByCode(typeCode)
                .orElseThrow(() -> new GeneralException(ErrorStatus.BAD_REQUEST));

        Notification notification = Notification.builder()
                .member(receiver)
                .actor(actor)
                .type(type)
                .title(title)
                .content(content)
                .sentAt(java.time.LocalDateTime.now())
                .sourceType(sourceType)
                .sourceId(sourceId)
                .build();
        notificationRepository.save(notification);

        // 3. FCM 전송
        fcmTokenRepository.findById(receiverId).ifPresent(fcmToken -> {
            fcmService.send(fcmToken.getToken(), title, content);
        });
    }

    private boolean checkSettingEnabled(NotificationSetting setting, String typeCode) {
        return switch (typeCode) {
            case "IPO_ALL" -> setting.getIpoAll();
            case "IPO_WATCHLIST" -> setting.getIpoWatchlist();
            case "IPO_SUB_DAY" -> setting.getIpoSubscriptionDay();
            case "IPO_LIST_DAY_BEFORE" -> setting.getIpoListingDayBefore();
            case "IPO_LIST_30MIN_BEFORE" -> setting.getIpoListing30minBefore();
            case "COMMENT" -> setting.getComment();
            case "MENTION" -> setting.getMention();
            default -> true;
        };
    }

    /**
     * FCM 토큰을 저장하거나 업데이트합니다.
     */
    @Transactional
    public void updateFcmToken(Integer memberId, FcmTokenUpdateRequest request) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));

        fcmTokenRepository.findById(memberId)
                .ifPresentOrElse(
                        fcmToken -> fcmToken.updateToken(request.getToken()),
                        () -> fcmTokenRepository.save(FcmToken.builder()
                                .member(member)
                                .token(request.getToken())
                                .build())
                );
    }

    /**
     * 회원의 알림 설정을 조회합니다. 설정이 없으면 기본값으로 생성합니다.
     */
    @Transactional
    public NotificationSettingResponse getNotificationSetting(Integer memberId) {
        NotificationSetting setting = notificationSettingRepository.findById(memberId)
                .orElseGet(() -> {
                    Member member = memberRepository.findById(memberId)
                            .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));
                    return notificationSettingRepository.save(NotificationSetting.builder()
                            .member(member)
                            .build());
                });

        return NotificationSettingResponse.from(setting);
    }

    /**
     * 회원의 알림 설정을 수정합니다.
     */
    @Transactional
    public void updateNotificationSetting(Integer memberId, NotificationSettingUpdateRequest request) {
        NotificationSetting setting = notificationSettingRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.BAD_REQUEST)); // 설정이 반드시 존재해야 함(조회 시 자동생성되므로)

        setting.update(
                request.getIpoAll(),
                request.getIpoWatchlist(),
                request.getIpoSubscriptionDay(),
                request.getIpoListingDayBefore(),
                request.getIpoListing30minBefore(),
                request.getComment(),
                request.getMention()
        );
    }

    /**
     * 회원의 알림 목록을 조회합니다. 최신순으로 정렬됩니다.
     */
    public List<NotificationResponse> getNotifications(Integer memberId) {
        return notificationRepository.findAllByMemberMemberIdOrderBySentAtDesc(memberId)
                .stream()
                .map(NotificationResponse::from)
                .collect(Collectors.toList());
    }

    /**
     * 알림을 읽음 처리합니다.
     */
    @Transactional
    public void readNotification(Integer notificationId, Integer memberId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.BAD_REQUEST));

        if (!notification.getMember().getMemberId().equals(memberId)) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED_MODIFICATION);
        }

        notification.read();
    }
}
