package com.ssafy.ipo.ipo.application;

import com.ssafy.ipo.bookmark.domain.UserIpoRepository;
import com.ssafy.ipo.common.presentation.response.exception.GeneralException;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
import com.ssafy.ipo.ipo.domain.CompanyFinance;
import com.ssafy.ipo.ipo.domain.CompanyFinanceRepository;
import com.ssafy.ipo.ipo.domain.Ipo;
import com.ssafy.ipo.ipo.domain.IpoAnalysis;
import com.ssafy.ipo.ipo.domain.IpoAnalysisRepository;
import com.ssafy.ipo.ipo.domain.IpoRepository;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoAnalysisResponse;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoDetailHeaderResponse;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoOverviewResponse;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoScheduleResponse;
import java.time.YearMonth;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.Collections;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class IpoService {

    private final IpoRepository ipoRepository;
    private final UserIpoRepository userIpoRepository;
    private final IpoAnalysisRepository ipoAnalysisRepository;
    private final CompanyFinanceRepository companyFinanceRepository;

    public IpoScheduleResponse getThisWeekIpos(Integer memberId) {
        // 서버의 기본 타임존과 무관하게 한국 시간(KST)을 기준으로
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));

        // 월요일 00:00:00 부터 금요일 23:59:59 까지
        LocalDateTime startOfWeek = today.with(DayOfWeek.MONDAY).atStartOfDay();
        LocalDateTime endOfWeek = today.with(DayOfWeek.FRIDAY).atTime(LocalTime.MAX);

        Set<Integer> bookmarkedIpoIds = memberId != null
                ? userIpoRepository.findIpoIdsByMemberId(memberId)
                : Collections.emptySet();

        List<Ipo> ipos = ipoRepository.findIposScheduledBetween(startOfWeek, endOfWeek);
        return IpoScheduleResponse.of(ipos, LocalDateTime.now(ZoneId.of("Asia/Seoul")), bookmarkedIpoIds);
    }

    public IpoDetailHeaderResponse getIpoDetailHeader(Integer ipoId, Integer memberId) {
        Ipo ipo = ipoRepository.findByIdWithCompany(ipoId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.IPO_NOT_FOUND));

        Set<Integer> bookmarkedIpoIds = memberId != null
                ? userIpoRepository.findIpoIdsByMemberId(memberId)
                : Collections.emptySet();

        return IpoDetailHeaderResponse.of(ipo, bookmarkedIpoIds);
    }

    public IpoOverviewResponse getIpoOverview(Integer ipoId) {
        Ipo ipo = ipoRepository.findByIdWithBrokers(ipoId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.IPO_NOT_FOUND));

        return IpoOverviewResponse.from(ipo);
    }

    public IpoAnalysisResponse getIpoAnalysis(Integer ipoId) {
        Ipo ipo = ipoRepository.findByIdWithCompany(ipoId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.IPO_NOT_FOUND));

        IpoAnalysis analysis = ipoAnalysisRepository.findByIpoId(ipoId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.IPO_NOT_FOUND));

        List<CompanyFinance> finances = companyFinanceRepository
                .findTop4ByCompanyIdOrderByBaseYearDesc(ipo.getCompany().getCompanyId());
        Collections.reverse(finances);

        return IpoAnalysisResponse.of(analysis, finances);
    }

    public IpoScheduleResponse getMonthlyIpos(Integer memberId,Integer year,Integer month) {
        LocalDate now = LocalDate.now(ZoneId.of("Asia/Seoul"));

        // 둘 다 없으면 이번 달, 하나만 있으면 현재 기준으로 보완
        int targetYear = year != null ? year : now.getYear();
        int targetMonth = month != null ? month : now.getMonthValue();

        YearMonth yearMonth = YearMonth.of(targetYear, targetMonth);

        LocalDateTime startOfMonth = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime endOfMonth = yearMonth.atEndOfMonth().atTime(LocalTime.MAX);

        Set<Integer> bookmarkedIpoIds = memberId != null
                ? userIpoRepository.findIpoIdsByMemberId(memberId)
                : Collections.emptySet();
        List<Ipo> ipos = ipoRepository.findIposScheduledBetween(startOfMonth, endOfMonth);
        return IpoScheduleResponse.of(ipos, LocalDateTime.now(ZoneId.of("Asia/Seoul")), bookmarkedIpoIds);
    }

    public String getCompanyName(Integer ipoId) {
        return ipoRepository.findByIdWithCompany(ipoId)
                .map(ipo -> ipo.getCompany().getCompanyName())
                .orElseThrow(() -> new GeneralException(ErrorStatus.IPO_NOT_FOUND));
    }
}
