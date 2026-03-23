package com.ssafy.ipo.bookmark.application;

import com.ssafy.ipo.bookmark.domain.UserIpo;
import com.ssafy.ipo.bookmark.domain.UserIpoRepository;
import com.ssafy.ipo.common.presentation.response.exception.GeneralException;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
import com.ssafy.ipo.ipo.domain.Ipo;
import com.ssafy.ipo.ipo.domain.IpoRepository;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoScheduleResponse;
import com.ssafy.ipo.member.domain.Member;
import com.ssafy.ipo.member.domain.MemberRepository;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BookmarkService {

    private final UserIpoRepository userIpoRepository;
    private final MemberRepository memberRepository;
    private final IpoRepository ipoRepository;

    @Transactional(readOnly = true)
    public List<IpoScheduleResponse.IpoData> getBookmarkedIpos(Integer memberId) {
        List<Ipo> ipos = userIpoRepository.findIposByMemberId(memberId);
        Set<Integer> bookmarkedIds = userIpoRepository.findIpoIdsByMemberId(memberId);
        return ipos.stream()
                .map(ipo -> IpoScheduleResponse.toIpoData(ipo, bookmarkedIds))
                .toList();
    }

    @Transactional
    public boolean toggleBookmark(Integer memberId, Integer ipoId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));

        Ipo ipo = ipoRepository.findById(ipoId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.BAD_REQUEST));

        Optional<UserIpo> existing = userIpoRepository.findByMemberAndIpo(member, ipo);

        if (existing.isPresent()) {
            userIpoRepository.delete(existing.get());
            return false;
        }

        userIpoRepository.save(UserIpo.builder()
                .member(member)
                .ipo(ipo)
                .build());
        return true;
    }
}
