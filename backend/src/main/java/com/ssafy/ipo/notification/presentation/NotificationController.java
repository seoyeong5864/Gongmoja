package com.ssafy.ipo.notification.presentation;

import com.ssafy.ipo.common.presentation.MemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.notification.application.NotificationService;
import com.ssafy.ipo.notification.presentation.dto.request.FcmTokenUpdateRequest;
import com.ssafy.ipo.notification.presentation.dto.request.NotificationSettingUpdateRequest;
import com.ssafy.ipo.notification.presentation.dto.response.NotificationResponse;
import com.ssafy.ipo.notification.presentation.dto.response.NotificationSettingResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Notification", description = "알림 관련 API (FCM 토큰, 설정, 목록 조회)")
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @Operation(summary = "FCM 토큰 저장/업데이트", description = "로그인한 유저의 FCM 디바이스 토큰을 저장하거나 최신 상태로 갱신합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "토큰 저장 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 회원")
    })
    @PostMapping("/fcm-token")
    public ApiResponse<String> updateFcmToken(
            @Parameter(hidden = true) @MemberId Integer memberId,
            @RequestBody FcmTokenUpdateRequest request) {
        notificationService.updateFcmToken(memberId, request);
        return ApiResponse.onSuccess("FCM 토큰이 저장되었습니다.");
    }

    @Operation(summary = "알림 설정 조회", description = "현재 유저의 각 항목별(IPO, 댓글 등) 알림 수신 동의 상태를 조회합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")
    })
    @GetMapping("/settings")
    public ApiResponse<NotificationSettingResponse> getNotificationSetting(
            @Parameter(hidden = true) @MemberId Integer memberId) {
        return ApiResponse.onSuccess(notificationService.getNotificationSetting(memberId));
    }

    @Operation(summary = "알림 설정 수정", description = "유저의 알림 수신 설정을 변경합니다. (null인 필드는 기존 값을 유지합니다.)")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "설정 수정 성공")
    })
    @PutMapping("/settings")
    public ApiResponse<String> updateNotificationSetting(
            @Parameter(hidden = true) @MemberId Integer memberId,
            @RequestBody NotificationSettingUpdateRequest request) {
        notificationService.updateNotificationSetting(memberId, request);
        return ApiResponse.onSuccess("알림 설정이 수정되었습니다.");
    }

    @Operation(summary = "내 알림 목록 조회", description = "유저에게 전송된 전체 알림 내역을 최신순으로 조회합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "목록 조회 성공")
    })
    @GetMapping
    public ApiResponse<List<NotificationResponse>> getNotifications(
            @Parameter(hidden = true) @MemberId Integer memberId) {
        return ApiResponse.onSuccess(notificationService.getNotifications(memberId));
    }

    @Operation(summary = "알림 읽음 처리", description = "특정 알림의 읽음 상태를 true로 변경합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "읽음 처리 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "본인의 알림이 아님"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 알림")
    })
    @PatchMapping("/{notificationId}/read")
    public ApiResponse<String> readNotification(
            @Parameter(hidden = true) @MemberId Integer memberId,
            @Parameter(description = "읽음 처리할 알림 ID", example = "1")
            @PathVariable Integer notificationId) {
        notificationService.readNotification(notificationId, memberId);
        return ApiResponse.onSuccess("알림이 읽음 처리되었습니다.");
    }
}
