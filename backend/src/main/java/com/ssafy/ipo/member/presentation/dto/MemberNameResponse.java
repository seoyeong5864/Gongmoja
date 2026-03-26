package com.ssafy.ipo.member.presentation.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "회원 이름 조회 응답")
public record MemberNameResponse(
        @Schema(description = "회원 이름", example = "홍길동")
        String name
) {
}