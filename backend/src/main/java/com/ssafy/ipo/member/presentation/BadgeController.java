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
}
