package com.ssafy.ipo.auth.infrastructure;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class TokenAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper;

    @Override
    public void commence(HttpServletRequest request, HttpServletResponse response,
                         AuthenticationException authException) throws IOException {
        ErrorStatus errorStatus = ErrorStatus.UNAUTHORIZED;

        response.setStatus(errorStatus.getHttpStatus().value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");

        ApiResponse<Void> body = ApiResponse.onFailure(errorStatus, null);
        response.getWriter().write(objectMapper.writeValueAsString(body));
    }
}
