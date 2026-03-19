package com.ssafy.ipo.bookmark.domain;

import com.ssafy.ipo.ipo.domain.Ipo;
import com.ssafy.ipo.member.domain.Member;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserIpoRepository extends JpaRepository<UserIpo, UserIpoId> {

    Optional<UserIpo> findByMemberAndIpo(Member member, Ipo ipo);

    boolean existsByMemberAndIpo(Member member, Ipo ipo);
}
