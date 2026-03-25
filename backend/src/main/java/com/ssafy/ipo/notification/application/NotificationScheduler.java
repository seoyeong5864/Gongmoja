package com.ssafy.ipo.notification.application;

import com.ssafy.ipo.bookmark.domain.UserIpo;
import com.ssafy.ipo.bookmark.domain.UserIpoRepository;
import com.ssafy.ipo.ipo.domain.Ipo;
import com.ssafy.ipo.ipo.domain.IpoRepository;
import com.ssafy.ipo.notification.domain.NotificationSetting;
import com.ssafy.ipo.notification.domain.SourceType;
import com.ssafy.ipo.notification.infrastructure.NotificationSettingRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * 정해진 시간에 알림을 자동으로 전송하는 스케줄러입니다.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationScheduler {

    private final IpoRepository ipoRepository;
    private final UserIpoRepository userIpoRepository;
    private final NotificationSettingRepository notificationSettingRepository;
    private final NotificationService notificationService;

    /**
     * 청약 당일 오전 9시 알림
     */
    @Scheduled(cron = "0 0 9 * * *")
    @Transactional(readOnly = true)
    public void scheduleSubscriptionDay() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);
        
        List<Ipo> subStartIpos = ipoRepository.findIposScheduledBetween(startOfDay, endOfDay).stream()
                .filter(ipo -> ipo.getSubStartDt() != null && 
                        !ipo.getSubStartDt().isBefore(startOfDay) && 
                        !ipo.getSubStartDt().isAfter(endOfDay))
                .toList();

        for (Ipo ipo : subStartIpos) {
            String title = "청약 시작 안내";
            String content = String.format("[%s] 청약이 오늘 시작됩니다!", ipo.getCompany().getCompanyName());
            sendIpoNotification(ipo, "IPO_SUB_DAY", title, content);
        }
    }

    /**
     * 상장 전날 오후 6시 알림
     */
    @Scheduled(cron = "0 0 18 * * *")
    @Transactional(readOnly = true)
    public void scheduleListingDayBefore() {
        LocalDateTime tomorrowStart = LocalDate.now().plusDays(1).atStartOfDay();
        LocalDateTime tomorrowEnd = LocalDate.now().plusDays(1).atTime(LocalTime.MAX);

        List<Ipo> tomorrowListingIpos = ipoRepository.findIposScheduledBetween(tomorrowStart, tomorrowEnd).stream()
                .filter(ipo -> ipo.getListingDt() != null && 
                        !ipo.getListingDt().isBefore(tomorrowStart) && 
                        !ipo.getListingDt().isAfter(tomorrowEnd))
                .toList();

        for (Ipo ipo : tomorrowListingIpos) {
            String title = "상장 전날 안내";
            String content = String.format("[%s] 내일 상장 예정입니다. 잊지 마세요!", ipo.getCompany().getCompanyName());
            sendIpoNotification(ipo, "IPO_LIST_DAY_BEFORE", title, content);
        }
    }

    /**
     * 상장 30분 전 (오전 8시 30분) 알림
     */
    @Scheduled(cron = "0 30 8 * * *")
    @Transactional(readOnly = true)
    public void scheduleListing30MinBefore() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);

        List<Ipo> listingTodayIpos = ipoRepository.findIposScheduledBetween(startOfDay, endOfDay).stream()
                .filter(ipo -> ipo.getListingDt() != null && 
                        !ipo.getListingDt().isBefore(startOfDay) && 
                        !ipo.getListingDt().isAfter(endOfDay))
                .toList();

        for (Ipo ipo : listingTodayIpos) {
            String title = "상장 30분 전 안내";
            String content = String.format("[%s] 30분 뒤 상장됩니다. 준비하세요!", ipo.getCompany().getCompanyName());
            sendIpoNotification(ipo, "IPO_LIST_30MIN_BEFORE", title, content);
        }
    }

    /**
     * IPO 관련 알림을 대상 사용자에게 전송합니다.
     */
    private void sendIpoNotification(Ipo ipo, String typeCode, String title, String content) {
        // 1. ipo_all 을 켠 모든 사용자에게 전송 시도
        // (현실적으로는 성능을 위해 Batch 처리가 필요하겠으나, 여기서는 기본 로직 구현)
        List<NotificationSetting> allSubscribers = notificationSettingRepository.findAll().stream()
                .filter(NotificationSetting::getIpoAll)
                .toList();

        for (NotificationSetting setting : allSubscribers) {
            notificationService.sendNotification(setting.getMemberId(), null, typeCode, 
                    SourceType.IPO, ipo.getIpoId(), title, content);
        }

        // 2. 관심등록(watchlist)을 한 사용자 중 ipo_all 이 꺼져 있는 사용자에게 전송
        List<UserIpo> bookmarks = userIpoRepository.findByIpoIpoId(ipo.getIpoId());
        for (UserIpo bookmark : bookmarks) {
            Integer memberId = bookmark.getMember().getMemberId();
            NotificationSetting setting = notificationSettingRepository.findById(memberId).orElse(null);
            
            if (setting != null && !setting.getIpoAll()) {
                // ipo_all이 꺼져있더라도 watchlist 설정을 켠 경우 알림 전송 (sendNotification 내부에서 typeCode로 한 번 더 체크함)
                notificationService.sendNotification(memberId, null, typeCode, 
                        SourceType.IPO, ipo.getIpoId(), title, content);
            }
        }
    }
}
