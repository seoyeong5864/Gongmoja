package com.ssafy.ipo.member.presentation;

import com.ssafy.ipo.common.presentation.MemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.member.application.BadgeService;
import com.ssafy.ipo.member.presentation.dto.BadgeResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Badge", description = "뱃지 API")
@RestController
@RequiredArgsConstructor
public class BadgeController {

    private final BadgeService badgeService;

    @Operation(
            summary = "나의 뱃지 목록 조회",
            description = "전체 뱃지 목록을 조회하며, 현재 사용자의 획득 여부(isEarned)를 포함합니다."
    )
    @GetMapping("/api/members/badges")
    public ApiResponse<List<BadgeResponse>> getMyBadges(@MemberId Integer memberId) {
        return ApiResponse.onSuccess(badgeService.getMyBadges(memberId));
    }

    @Operation(
            summary = "활성 뱃지 토글",
            description = "뱃지를 활성화/비활성화합니다. 이미 활성화된 뱃지를 다시 요청하면 비활성화됩니다. 다른 뱃지가 활성화되어 있으면 자동으로 해제됩니다."
    )
    @PatchMapping("/api/members/badges/{badgeId}/active")
    public ApiResponse<Void> toggleActiveBadge(@MemberId Integer memberId, @PathVariable Integer badgeId) {
        badgeService.toggleActiveBadge(memberId, badgeId);
        return ApiResponse.OK;
    }
}
