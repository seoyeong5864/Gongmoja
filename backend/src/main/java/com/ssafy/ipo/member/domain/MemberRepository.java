package com.ssafy.ipo.member.domain;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MemberRepository extends JpaRepository<Member, Integer> {

    Optional<Member> findByKakaoId(Long kakaoId);

    boolean existsByNickname(String nickname);
}
