package com.ssafy.ipo.ipo.application;

import com.ssafy.ipo.bookmark.domain.UserIpoRepository;
import com.ssafy.ipo.ipo.domain.IpoRepository;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoScheduleResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class IpoService {

    private final IpoRepository ipoRepository;
    private final UserIpoRepository userIpoRepository;

    public List<IpoScheduleResponse> getThisWeekIpos(Integer memberId) {
        // 서버의 기본 타임존과 무관하게 한국 시간(KST)을 기준으로
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));

        // 월요일 00:00:00 부터 금요일 23:59:59 까지
        LocalDateTime startOfWeek = today.with(DayOfWeek.MONDAY).atStartOfDay();
        LocalDateTime endOfWeek = today.with(DayOfWeek.FRIDAY).atTime(LocalTime.MAX);

        Set<Integer> bookmarkedIpoIds = memberId != null
                ? userIpoRepository.findIpoIdsByMemberId(memberId)
                : Collections.emptySet();

        return ipoRepository.findIposScheduledBetween(startOfWeek, endOfWeek).stream()
                .flatMap(ipo -> IpoScheduleResponse.listOf(ipo, today, startOfWeek, endOfWeek, bookmarkedIpoIds).stream())
                .sorted(Comparator.comparing(IpoScheduleResponse::isBookmarked).reversed())
                .collect(Collectors.toList());
    }
}
