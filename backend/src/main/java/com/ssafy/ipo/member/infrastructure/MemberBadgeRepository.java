package com.ssafy.ipo.member.infrastructure;

import com.ssafy.ipo.member.domain.MemberBadge;
import com.ssafy.ipo.member.domain.MemberBadgeId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberBadgeRepository extends JpaRepository<MemberBadge, MemberBadgeId> {

    List<MemberBadge> findByMemberMemberId(Integer memberId);
}
