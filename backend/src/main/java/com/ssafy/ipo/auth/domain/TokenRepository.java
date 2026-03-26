package com.ssafy.ipo.auth.domain;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TokenRepository extends JpaRepository<Token, Long> {

    Optional<Token> findByToken(String token);

    void deleteByToken(String token);

    void deleteAllByMemberId(Integer memberId);
}
