package com.ssafy.ipo.auth.infrastructure;

import com.ssafy.ipo.auth.application.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    private static final int COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30일

    private final AuthService authService;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${app.cookie-domain:}")
    private String cookieDomain;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        Integer memberId = oAuth2User.getAttribute("memberId");
        Boolean isNewMember = oAuth2User.getAttribute("isNewMember");

        String token = authService.createToken(memberId);

        ResponseCookie.ResponseCookieBuilder cookieBuilder = ResponseCookie.from("SESSION_TOKEN", token)
                .httpOnly(true)
                .path("/")
                .maxAge(COOKIE_MAX_AGE)
                .secure(true)
                .sameSite("None");

        if (!cookieDomain.isEmpty()) {
            cookieBuilder.domain(cookieDomain);
        }

        response.addHeader("Set-Cookie", cookieBuilder.build().toString());
        response.sendRedirect(frontendUrl + "?isNew=" + isNewMember);
    }
}