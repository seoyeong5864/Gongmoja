package com.ssafy.ipo.notification.application;

import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * 실제로 Firebase를 통해 알림을 전송하는 서비스입니다.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FcmService {

    /**
     * 특정 디바이스 토큰으로 알림을 전송합니다.
     */
    public void send(String token, String title, String body) {
        try {
            Message message = Message.builder()
                    .setToken(token)
                    .setNotification(Notification.builder()
                            .setTitle(title)
                            .setBody(body)
                            .build())
                    .build();

            String response = FirebaseMessaging.getInstance().send(message);
            log.info("Successfully sent message: " + response);
        } catch (Exception e) {
            log.error("Failed to send FCM message: " + e.getMessage());
        }
    }
}
