package com.ssafy.ipo.community.presentation.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "게시글 작성 요청")
public record PostCreateRequest(
    @Schema(description = "기업 ID", example = "1", requiredMode = Schema.RequiredMode.REQUIRED)
    Integer companyId,
    @Schema(description = "게시글 제목", example = "이 기업 공모주 어떤가요?", requiredMode = Schema.RequiredMode.REQUIRED)
    String title,
    @Schema(description = "게시글 내용", example = "수요예측 결과가 좋게 나온 것 같아요.", requiredMode = Schema.RequiredMode.REQUIRED)
    String content
) {
}
