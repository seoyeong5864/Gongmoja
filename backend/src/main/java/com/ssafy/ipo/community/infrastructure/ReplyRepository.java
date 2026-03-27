package com.ssafy.ipo.community.infrastructure;

import com.ssafy.ipo.community.domain.Reply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ReplyRepository extends JpaRepository<Reply, Integer> {
    
    @Query("SELECT r FROM Reply r JOIN FETCH r.member WHERE r.post.postId = :postId AND r.isDeleted = false ORDER BY r.createdAt ASC")
    List<Reply> findAllByPostPostIdAndIsDeletedFalseOrderByCreatedAtAsc(@Param("postId") Integer postId);
    
    @Query("SELECT r FROM Reply r JOIN FETCH r.member JOIN FETCH r.post WHERE r.replyId = :replyId AND r.isDeleted = false")
    Optional<Reply> findByReplyIdAndIsDeletedFalse(@Param("replyId") Integer replyId);
}
