package com.ssafy.ipo.auth.presentation;

import com.ssafy.ipo.common.presentation.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Auth", description = "인증 API")
@RestController
public class AuthController {

    @Operation(
            summary = "카카오 로그인",
            description = "카카오 로그인 페이지로 리다이렉트합니다. 로그인 성공 시 SESSION_TOKEN 쿠키가 설정되고 프론트엔드로 리다이렉트됩니다."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "302", description = "카카오 로그인 페이지로 리다이렉트")
    })
    @GetMapping("/api/auth/kakao")
    public void kakaoLogin(HttpServletResponse response) throws IOException {
        response.sendRedirect("/oauth2/authorization/kakao");
    }

}