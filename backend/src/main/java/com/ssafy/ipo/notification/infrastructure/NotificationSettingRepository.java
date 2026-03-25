package com.ssafy.ipo.notification.infrastructure;

import com.ssafy.ipo.notification.domain.NotificationSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * NotificationSetting 엔티티에 대한 데이터 접근을 담당하는 리포지토리입니다.
 */
@Repository
public interface NotificationSettingRepository extends JpaRepository<NotificationSetting, Integer> {
}
