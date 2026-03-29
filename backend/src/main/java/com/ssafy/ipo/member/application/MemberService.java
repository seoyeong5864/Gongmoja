package com.ssafy.ipo.member.application;

import com.ssafy.ipo.common.presentation.response.exception.GeneralException;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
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

    @Transactional
    public void changeNickname(Integer memberId, String nickname) {
        if (nickname == null || nickname.isBlank() || nickname.length() > 15) {
            throw new GeneralException(ErrorStatus.NICKNAME_INVALID);
        }

        if (memberRepository.existsByNickname(nickname)) {
            throw new GeneralException(ErrorStatus.NICKNAME_DUPLICATED);
        }

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));

        member.changeNickname(nickname);
    }

    public String getMemberName(Integer memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));
        return member.getNickname();
    }

    public record MemberResult(Member member, boolean isNew) {
    }
}
