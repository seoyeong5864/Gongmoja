package com.ssafy.ipo.community.presentation.dto.response;

import com.ssafy.ipo.community.domain.Post;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "게시글 상세 조회 응답")
public record PostDetailResponse(
    @Schema(description = "게시글 ID", example = "1", requiredMode = Schema.RequiredMode.REQUIRED)
    Integer postId,
    @Schema(description = "기업명", example = "삼성전자", requiredMode = Schema.RequiredMode.REQUIRED)
    String companyName,
    @Schema(description = "게시글 제목", example = "이거 괜찮나요?", requiredMode = Schema.RequiredMode.REQUIRED)
    String title,
    @Schema(description = "게시글 내용", example = "수요예측 결과가 좋게 나온 것 같아요.", requiredMode = Schema.RequiredMode.REQUIRED)
    String content,
    @Schema(description = "작성자 닉네임", example = "김싸피", requiredMode = Schema.RequiredMode.REQUIRED)
    String authorNickname,
    @Schema(description = "작성자 프로필 이미지 URL")
    String authorProfile,
    @Schema(description = "작성자 뱃지 이름", example = "프로청약러")
    String authorBadgeName,
    @Schema(description = "좋아요 수", example = "10", requiredMode = Schema.RequiredMode.REQUIRED)
    Integer likeCount,
    @Schema(description = "댓글 수", example = "5", requiredMode = Schema.RequiredMode.REQUIRED)
    Integer commentCount,
    @Schema(description = "생성 일시", requiredMode = Schema.RequiredMode.REQUIRED)
    LocalDateTime createdAt,
    @Schema(description = "좋아요 여부", example = "true", requiredMode = Schema.RequiredMode.REQUIRED)
    Boolean isLiked
) {
    public static PostDetailResponse of(Post post, Boolean isLiked) {
        return new PostDetailResponse(
                post.getPostId(),
                post.getCompany().getCompanyName(),
                post.getTitle(),
                post.getContent(),
                post.getMember().getNickname(),
                post.getMember().getProfile(),
                post.getMember().getActiveBadge()
                        .map(badge -> badge.getName())
                        .orElse(null),
                post.getLikeCount(),
                post.getCommentCount(),
                post.getCreatedAt(),
                isLiked
        );
    }
}
