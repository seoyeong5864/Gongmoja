package com.ssafy.ipo.auth.application;

import com.ssafy.ipo.auth.domain.Token;
import com.ssafy.ipo.auth.domain.TokenRepository;
import java.time.LocalDateTime;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final int TOKEN_EXPIRY_DAYS = 30;

    private final TokenRepository tokenRepository;

    @Transactional
    public void deleteToken(Integer memberId) {
        tokenRepository.deleteById(memberId);
    }

    @Transactional
    public String createToken(Integer memberId) {
        String newToken = UUID.randomUUID().toString();
        LocalDateTime expiredAt = LocalDateTime.now().plusDays(TOKEN_EXPIRY_DAYS);

        tokenRepository.findById(memberId)
                .ifPresentOrElse(
                        token -> token.refresh(newToken, expiredAt),
                        () -> tokenRepository.save(
                                Token.builder()
                                        .memberId(memberId)
                                        .token(newToken)
                                        .expiredAt(expiredAt)
                                        .build()
                        )
                );

        return newToken;
    }
}
