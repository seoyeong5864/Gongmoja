package com.ssafy.ipo.community.infrastructure;

import com.ssafy.ipo.community.domain.PostLike;
import com.ssafy.ipo.community.domain.PostLikeId;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PostLikeRepository extends JpaRepository<PostLike, PostLikeId> {
    
    Optional<PostLike> findByPostPostIdAndMemberMemberId(Integer postId, Integer memberId);
}
