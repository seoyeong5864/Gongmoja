package com.ssafy.ipo.auth.infrastructure;

import com.ssafy.ipo.member.application.MemberService;
import com.ssafy.ipo.member.application.MemberService.MemberResult;
import java.util.Collections;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final MemberService memberService;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        Long kakaoId = Long.valueOf(oAuth2User.getName());

        Map<String, Object> kakaoAccount = oAuth2User.getAttribute("kakao_account");
        String nickname = null;
        String profileImageUrl = null;

        if (kakaoAccount != null) {
            @SuppressWarnings("unchecked")
            Map<String, Object> profile = (Map<String, Object>) kakaoAccount.get("profile");
            if (profile != null) {
                nickname = (String) profile.get("nickname");
                profileImageUrl = (String) profile.get("profile_image_url");
            }
        }

        MemberResult result = memberService.findOrCreateByKakaoId(kakaoId, nickname, profileImageUrl);

        Map<String, Object> attributes = Map.of(
                "id", kakaoId,
                "memberId", result.member().getMemberId(),
                "isNewMember", result.isNew()
        );

        return new DefaultOAuth2User(
                Collections.singleton(new SimpleGrantedAuthority("ROLE_USER")),
                attributes,
                "id"
        );
    }
}
