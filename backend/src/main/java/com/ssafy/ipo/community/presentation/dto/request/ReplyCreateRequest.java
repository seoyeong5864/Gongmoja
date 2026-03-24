package com.ssafy.ipo.community.presentation.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "댓글 작성 요청")
public record ReplyCreateRequest(
    @Schema(description = "게시글 ID", example = "1")
    Integer postId,
    @Schema(description = "댓글 내용", example = "저도 그렇게 생각해요.")
    String content
) {
}
