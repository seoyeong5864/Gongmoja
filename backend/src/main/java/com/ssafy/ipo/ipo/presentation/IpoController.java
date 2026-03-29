package com.ssafy.ipo.ipo.presentation;

import com.ssafy.ipo.common.presentation.OptionalMemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.ipo.application.IpoService;
import com.ssafy.ipo.ipo.application.NewsService;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoAnalysisResponse;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoDetailHeaderResponse;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoOverviewResponse;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoScheduleResponse;
import com.ssafy.ipo.ipo.presentation.dto.response.NewsResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.YearMonth;
import java.util.Date;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "IPO", description = "공모주 API")
@RestController
@RequestMapping("/ipo")
@RequiredArgsConstructor
@Slf4j
public class IpoController {

    private final IpoService ipoService;
    private final NewsService newsService;

    @Operation(summary = "이번주 공모주 일정 조회", description = "이번 주(월~금) 기간에 해당하는 공모주 일정을 반환합니다. "
            + "북마크한 공모주가 상단에 정렬되며, 증권사별 경쟁률은 실시간 경쟁률 우선, 없을 경우 예상 경쟁률로 반환됩니다.")
    @GetMapping("/schedule/weekly")
    public ApiResponse<IpoScheduleResponse> getThisWeekIpoSchedules(
            @OptionalMemberId Integer memberId) {
        return ApiResponse.onSuccess(ipoService.getThisWeekIpos(memberId));
    }

    @Operation(summary = "공모주 상세 헤더 조회", description = "공모주 상세 페이지의 공통 헤더 정보를 반환합니다. "
            + "회사명, 종목코드, 업종, 북마크 여부, 일정 타임라인(수요예측/청약/환불/상장)이 포함됩니다.")
    @GetMapping("/{ipoId}")
    public ApiResponse<IpoDetailHeaderResponse> getIpoDetailHeader(
            @PathVariable Integer ipoId,
            @OptionalMemberId Integer memberId) {
        return ApiResponse.onSuccess(ipoService.getIpoDetailHeader(ipoId, memberId));
    }

    @Operation(summary = "공모주 상세 - 공모정보 탭 조회", description = "공모주 상세 페이지의 공모정보 탭 데이터를 반환합니다. "
            + "공모개요, 수요예측 결과, 주관사별 배정물량이 포함됩니다. "
            + "실시간 경쟁률이 있으면 우선 반환하고, 없으면 예상 경쟁률을 반환합니다.")
    @GetMapping("/{ipoId}/info")
    public ApiResponse<IpoOverviewResponse> getIpoOverview(
            @PathVariable Integer ipoId) {
        return ApiResponse.onSuccess(ipoService.getIpoOverview(ipoId));
    }

    @Operation(summary = "공모주 상세 - 기업분석/투자위험 탭 조회", description = "공모주 상세 페이지의 기업분석 탭과 투자위험 탭 데이터를 반환합니다. "
            + "DART 핵심 사업 요약, 3개년 실적, 재무제표 분석, AI 위험 등급, 위험 요인이 포함됩니다.")
    @GetMapping("/{ipoId}/analysis")
    public ApiResponse<IpoAnalysisResponse> getIpoAnalysis(
            @PathVariable Integer ipoId) {
        return ApiResponse.onSuccess(ipoService.getIpoAnalysis(ipoId));
    }

    @Operation(summary = "공모주 상세 - 뉴스 탭 조회", description = "기업명 기반 뉴스 검색 결과를 반환합니다.")
    @GetMapping("/{ipoId}/news")
    public ApiResponse<List<NewsResponse>> getIpoNews(
            @PathVariable Integer ipoId) {
        String companyName = ipoService.getCompanyName(ipoId);
        return ApiResponse.onSuccess(newsService.getIpoNews(companyName));
    }

    @Operation(summary = "월별 공모주 일정 조회", description = "이번 달 기간에 해당하는 공모주 일정을 반환합니다. "
            + "증권사별 경쟁률은 실시간 경쟁률 우선, 없을 경우 예상 경쟁률로 반환됩니다.")
    @GetMapping("/schedule/monthly")
    public ApiResponse<IpoScheduleResponse> getThisMonthlyIpoSchedules(
            @OptionalMemberId Integer memberId,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        return ApiResponse.onSuccess(ipoService.getMonthlyIpos(memberId,year,month));
    }
}
