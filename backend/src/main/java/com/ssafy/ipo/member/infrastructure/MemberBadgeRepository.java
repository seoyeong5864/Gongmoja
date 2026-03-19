package com.ssafy.ipo.member.infrastructure;

import com.ssafy.ipo.member.domain.MemberBadge;
import com.ssafy.ipo.member.domain.MemberBadgeId;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberBadgeRepository extends JpaRepository<MemberBadge, MemberBadgeId> {

    List<MemberBadge> findByMemberMemberId(Integer memberId);

    Optional<MemberBadge> findByMemberMemberIdAndBadgeBadgeId(Integer memberId, Integer badgeId);

    Optional<MemberBadge> findByMemberMemberIdAndIsActiveTrue(Integer memberId);
}
