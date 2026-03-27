package com.ssafy.ipo.member.application;

import com.ssafy.ipo.common.presentation.response.exception.GeneralException;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
import com.ssafy.ipo.member.domain.Badge;
import com.ssafy.ipo.member.domain.Member;
import com.ssafy.ipo.member.domain.MemberRepository;
import com.ssafy.ipo.member.infrastructure.BadgeRepository;
import com.ssafy.ipo.member.domain.MemberBadge;
import com.ssafy.ipo.member.infrastructure.MemberBadgeRepository;
import com.ssafy.ipo.member.presentation.dto.BadgeResponse;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BadgeService {

    private static final int MYDATA_CONNECTED_BADGE_ID = 4;

    private final BadgeRepository badgeRepository;
    private final MemberBadgeRepository memberBadgeRepository;
    private final MemberRepository memberRepository;

    public List<BadgeResponse> getMyBadges(Integer memberId) {
        List<Badge> allBadges = badgeRepository.findAll();

        Map<Integer, MemberBadge> memberBadgeMap = memberBadgeRepository.findByMemberMemberId(memberId)
                .stream()
                .collect(Collectors.toMap(
                        mb -> mb.getBadge().getBadgeId(),
                        mb -> mb
                ));

        return allBadges.stream()
                .map(badge -> {
                    MemberBadge mb = memberBadgeMap.get(badge.getBadgeId());
                    return new BadgeResponse(
                            badge.getBadgeId(),
                            badge.getCode(),
                            badge.getName(),
                            badge.getDescription(),
                            badge.getIconUrl(),
                            mb != null && mb.getIsEarned(),
                            mb != null && mb.getIsActive()
                    );
                })
                .toList();
    }

    @Transactional
    public void toggleActiveBadge(Integer memberId, Integer badgeId) {
        MemberBadge target = memberBadgeRepository
                .findByMemberMemberIdAndBadgeBadgeId(memberId, badgeId)
                .filter(MemberBadge::getIsEarned)
                .orElseThrow(() -> new GeneralException(ErrorStatus.BADGE_NOT_EARNED));

        // 같은 뱃지를 다시 누른 경우 → 해제만 (토글) — deactivate 이전에 체크해야 함
        boolean wasActive = target.getIsActive();

        // 기존 active 뱃지 해제
        memberBadgeRepository.findByMemberMemberIdAndIsActiveTrue(memberId)
                .ifPresent(MemberBadge::deactivate);

        if (wasActive) {
            return;
        }

        target.activate();
    }

    @Transactional
    public void grantMyDataConnectedBadge(Integer memberId) {
        // 이미 발급된 경우 무시
        if (memberBadgeRepository.findByMemberMemberIdAndBadgeBadgeId(memberId, MYDATA_CONNECTED_BADGE_ID).isPresent()) {
            return;
        }

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));

        Badge badge = badgeRepository.findById(MYDATA_CONNECTED_BADGE_ID)
                .orElseThrow(() -> new GeneralException(ErrorStatus.BADGE_NOT_FOUND));

        MemberBadge memberBadge = MemberBadge.builder()
                .member(member)
                .badge(badge)
                .isEarned(true)
                .isActive(false)
                .earnedAt(LocalDateTime.now())
                .build();

        memberBadgeRepository.save(memberBadge);
    }
}
