package com.ssafy.ipo.community.infrastructure;

import com.ssafy.ipo.community.domain.CommentLike;
import com.ssafy.ipo.community.domain.CommentLikeId;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CommentLikeRepository extends JpaRepository<CommentLike, CommentLikeId> {
    
    Optional<CommentLike> findByReplyReplyIdAndMemberMemberId(Integer replyId, Integer memberId);
}
