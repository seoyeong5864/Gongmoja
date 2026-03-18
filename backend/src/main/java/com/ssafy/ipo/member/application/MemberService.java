package com.ssafy.ipo.member.application;

import com.ssafy.ipo.member.domain.Member;
import com.ssafy.ipo.member.domain.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {

    private final MemberRepository memberRepository;

    @Transactional
    public MemberResult findOrCreateByKakaoId(Long kakaoId, String name, String profileImageUrl) {
        return memberRepository.findByKakaoId(kakaoId)
                .map(member -> new MemberResult(member, false))
                .orElseGet(() -> {
                    Member member = memberRepository.save(
                            Member.builder()
                                    .kakaoId(kakaoId)
                                    .name(name)
                                    .nickname(name)
                                    .profile(profileImageUrl)
                                    .build()
                    );
                    return new MemberResult(member, true);
                });
    }

    public record MemberResult(Member member, boolean isNew) {
    }
}
