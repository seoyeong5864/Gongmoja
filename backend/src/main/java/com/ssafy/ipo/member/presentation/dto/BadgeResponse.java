package com.ssafy.ipo.member.presentation.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "뱃지 조회 응답")
public record BadgeResponse(
        @Schema(description = "뱃지 ID", example = "1")
        Integer badgeId,

        @Schema(description = "뱃지 코드", example = "LIGHT_SELLER")
        String code,

        @Schema(description = "뱃지 이름", example = "빛의 매도자")
        String name,

        @Schema(description = "뱃지 설명", example = "상장 당일 1분 이내 매도")
        String description,

        @Schema(description = "뱃지 아이콘 URL")
        String iconUrl,

        @Schema(description = "획득 여부", example = "true")
        boolean isEarned,

        @Schema(description = "활성화 여부", example = "false")
        boolean isActive
) {
}
