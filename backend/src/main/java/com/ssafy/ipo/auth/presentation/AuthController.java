package com.ssafy.ipo.auth.presentation;

import com.ssafy.ipo.auth.application.AuthService;
import com.ssafy.ipo.common.presentation.MemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Auth", description = "인증 API")
@RestController
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Value("${app.cookie-domain:}")
    private String cookieDomain;

    @Operation(
            summary = "카카오 로그인",
            description = "카카오 로그인 페이지로 리다이렉트합니다. 로그인 성공 시 SESSION_TOKEN 쿠키가 설정되고 프론트엔드로 리다이렉트됩니다."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "302", description = "카카오 로그인 페이지로 리다이렉트")
    })
    @GetMapping("/auth/kakao")
    public void kakaoLogin(HttpServletResponse response) throws IOException {
        response.sendRedirect("/oauth2/authorization/kakao");
    }

    @Operation(
            summary = "로그아웃",
            description = "세션 토큰을 삭제하고 쿠키를 제거합니다."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "로그아웃 성공")
    })
    @PostMapping("/auth/logout")
    public ApiResponse<Void> logout(@MemberId Integer memberId, HttpServletRequest request, HttpServletResponse response) {
        String tokenValue = extractTokenFromCookie(request);
        if (tokenValue != null) {
            authService.deleteToken(tokenValue);
        }

        ResponseCookie.ResponseCookieBuilder cookieBuilder = ResponseCookie.from("SESSION_TOKEN", "")
                .httpOnly(true)
                .path("/")
                .maxAge(0)
                .secure(true)
                .sameSite("None");

        if (!cookieDomain.isEmpty()) {
            cookieBuilder.domain(cookieDomain);
        }

        response.addHeader("Set-Cookie", cookieBuilder.build().toString());

        return ApiResponse.OK;
    }

    private String extractTokenFromCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION_TOKEN".equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }
}