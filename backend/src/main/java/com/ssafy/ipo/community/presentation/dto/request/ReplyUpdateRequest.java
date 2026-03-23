package com.ssafy.ipo.community.presentation.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "댓글 수정 요청")
public record ReplyUpdateRequest(
    @Schema(description = "댓글 내용", example = "수정한 댓글 내용")
    String content
) {
}
