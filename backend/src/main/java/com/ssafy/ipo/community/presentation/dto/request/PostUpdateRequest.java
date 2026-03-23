package com.ssafy.ipo.community.presentation.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "게시글 수정 요청")
public record PostUpdateRequest(
    @Schema(description = "게시글 제목", example = "수정한 제목")
    String title,
    @Schema(description = "게시글 내용", example = "수정한 내용")
    String content
) {
}
