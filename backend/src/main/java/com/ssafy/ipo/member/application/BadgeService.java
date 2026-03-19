package com.ssafy.ipo.member.application;

import com.ssafy.ipo.common.presentation.response.exception.GeneralException;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
import com.ssafy.ipo.member.domain.Badge;
import com.ssafy.ipo.member.infrastructure.BadgeRepository;
import com.ssafy.ipo.member.domain.MemberBadge;
import com.ssafy.ipo.member.infrastructure.MemberBadgeRepository;
import com.ssafy.ipo.member.presentation.dto.BadgeResponse;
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

    private final BadgeRepository badgeRepository;
    private final MemberBadgeRepository memberBadgeRepository;

    public List<BadgeResponse> getMyBadges(Integer memberId) {
        List<Badge> allBadges = badgeRepository.findAll();

        Map<Integer, Boolean> earnedMap = memberBadgeRepository.findByMemberMemberId(memberId)
                .stream()
                .collect(Collectors.toMap(
                        mb -> mb.getBadge().getBadgeId(),
                        MemberBadge::getIsEarned
                ));

        return allBadges.stream()
                .map(badge -> new BadgeResponse(
                        badge.getBadgeId(),
                        badge.getCode(),
                        badge.getName(),
                        badge.getDescription(),
                        badge.getIconUrl(),
                        earnedMap.getOrDefault(badge.getBadgeId(), false)
                ))
                .toList();
    }

    @Transactional
    public void toggleActiveBadge(Integer memberId, Integer badgeId) {
        MemberBadge target = memberBadgeRepository
                .findByMemberMemberIdAndBadgeBadgeId(memberId, badgeId)
                .filter(MemberBadge::getIsEarned)
                .orElseThrow(() -> new GeneralException(ErrorStatus.BADGE_NOT_EARNED));

        // 기존 active 뱃지 해제
        memberBadgeRepository.findByMemberMemberIdAndIsActiveTrue(memberId)
                .ifPresent(MemberBadge::deactivate);

        // 같은 뱃지를 다시 누른 경우 → 해제만 (토글)
        if (target.getIsActive()) {
            return;
        }

        target.activate();
    }
}
