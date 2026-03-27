package com.ssafy.ipo.community.presentation.dto.response;

import com.ssafy.ipo.community.domain.Reply;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "댓글 조회 응답")
public record ReplyResponse(
    @Schema(description = "댓글 ID", example = "1")
    Integer replyId,
    @Schema(description = "작성자 닉네임", example = "김싸피")
    String authorNickname,
    @Schema(description = "작성자 프로필 이미지 URL")
    String authorProfile,
    @Schema(description = "작성자 뱃지 이름", example = "프로청약러")
    String authorBadgeName,
    @Schema(description = "댓글 내용", example = "저도 그렇게 생각해요.")
    String content,
    @Schema(description = "좋아요 수", example = "3")
    Integer likeCount,
    @Schema(description = "생성 일시")
    LocalDateTime createdAt,
    @Schema(description = "좋아요 여부", example = "false")
    Boolean isLiked
) {
    public static ReplyResponse of(Reply reply, Boolean isLiked) {
        return new ReplyResponse(
                reply.getReplyId(),
                reply.getMember().getNickname(),
                reply.getMember().getProfile(),
                reply.getMember().getActiveBadge()
                        .map(badge -> badge.getName())
                        .orElse(null),
                reply.getContent(),
                reply.getLikeCount(),
                reply.getCreatedAt(),
                isLiked
        );
    }
}
