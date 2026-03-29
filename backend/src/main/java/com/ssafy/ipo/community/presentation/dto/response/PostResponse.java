package com.ssafy.ipo.community.presentation.dto.response;

import com.ssafy.ipo.community.domain.Post;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "게시글 목록 조회 응답")
public record PostResponse(
    @Schema(description = "게시글 ID", example = "1")
    Integer postId,
    @Schema(description = "기업명", example = "삼성전자")
    String companyName,
    @Schema(description = "게시글 제목", example = "이거 괜찮나요?")
    String title,
    @Schema(description = "작성자 닉네임", example = "김싸피")
    String authorNickname,
    @Schema(description = "작성자 뱃지 이름", example = "프로청약러")
    String authorBadgeName,
    @Schema(description = "좋아요 수", example = "10")
    Integer likeCount,
    @Schema(description = "댓글 수", example = "5")
    Integer commentCount,
    @Schema(description = "생성 일시")
    LocalDateTime createdAt
) {
    public static PostResponse from(Post post) {
        return new PostResponse(
                post.getPostId(),
                post.getCompany().getCompanyName(),
                post.getTitle(),
                post.getMember().getNickname(),
                post.getMember().getActiveBadge()
                        .map(badge -> badge.getName())
                        .orElse(null),
                post.getLikeCount(),
                post.getCommentCount(),
                post.getCreatedAt()
        );
    }
}
