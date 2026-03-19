package com.ssafy.ipo.common.presentation;

import com.ssafy.ipo.auth.domain.TokenRepository;
import com.ssafy.ipo.common.presentation.response.exception.GeneralException;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.core.MethodParameter;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

@Component
@RequiredArgsConstructor
public class MemberIdArgumentResolver implements HandlerMethodArgumentResolver {

    private final TokenRepository tokenRepository;

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return (parameter.hasParameterAnnotation(MemberId.class)
                || parameter.hasParameterAnnotation(OptionalMemberId.class))
                && parameter.getParameterType().equals(Integer.class);
    }

    @Override
    public Object resolveArgument(MethodParameter parameter, ModelAndViewContainer mavContainer,
                                  NativeWebRequest webRequest, WebDataBinderFactory binderFactory) {
        boolean required = parameter.hasParameterAnnotation(MemberId.class);
        HttpServletRequest request = (HttpServletRequest) webRequest.getNativeRequest();

        Cookie[] cookies = request.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if ("SESSION_TOKEN".equals(cookie.getName())) {
                    return tokenRepository.findByToken(cookie.getValue())
                            .filter(token -> !token.isExpired())
                            .map(token -> token.getMemberId())
                            .orElseThrow(() -> new GeneralException(ErrorStatus.UNAUTHORIZED));
                }
            }
        }

        if (required) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED);
        }
        return null;
    }
}
