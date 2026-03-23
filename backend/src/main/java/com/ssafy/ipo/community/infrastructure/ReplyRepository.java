package com.ssafy.ipo.community.infrastructure;

import com.ssafy.ipo.community.domain.Reply;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ReplyRepository extends JpaRepository<Reply, Integer> {
    
    List<Reply> findAllByPostPostIdAndIsDeletedFalseOrderByCreatedAtAsc(Integer postId);
    
    Optional<Reply> findByReplyIdAndIsDeletedFalse(Integer replyId);
}
