package com.ssafy.ipo.bookmark.domain;

import com.ssafy.ipo.ipo.domain.Ipo;
import com.ssafy.ipo.member.domain.Member;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserIpoRepository extends JpaRepository<UserIpo, UserIpoId> {

    Optional<UserIpo> findByMemberAndIpo(Member member, Ipo ipo);

    boolean existsByMemberAndIpo(Member member, Ipo ipo);

    @Query("SELECT u.ipo.ipoId FROM UserIpo u WHERE u.member.memberId = :memberId")
    Set<Integer> findIpoIdsByMemberId(@Param("memberId") Integer memberId);
}
