package com.ssafy.ipo.portfolio.presentation;

import com.ssafy.ipo.common.presentation.MemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.portfolio.application.PortfolioService;
import com.ssafy.ipo.portfolio.presentation.dto.PortfolioHistoryResponse;
import com.ssafy.ipo.portfolio.presentation.dto.PortfolioOwnedResponse;
import com.ssafy.ipo.portfolio.presentation.dto.PortfolioRealizedResponse;
import com.ssafy.ipo.portfolio.presentation.dto.PortfolioSummaryResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Portfolio", description = "포트폴리오 API")
@RestController
@RequestMapping("/api/portfolio")
@RequiredArgsConstructor
public class PortfolioController {

    private final PortfolioService portfolioService;

    @Operation(summary = "전체 성과 조회", description = "총 수익, 수익률, 참여 횟수, 승률을 반환합니다.")
    @GetMapping("/summary")
    public ApiResponse<PortfolioSummaryResponse> getSummary(@MemberId Integer memberId) {
        return ApiResponse.onSuccess(portfolioService.getSummary(memberId));
    }

    @Operation(summary = "보유중인 공모 청약 조회", description = "아직 매도하지 않은 보유중인 공모 청약 목록을 반환합니다.")
    @GetMapping("/owned")
    public ApiResponse<PortfolioOwnedResponse> getOwned(@MemberId Integer memberId) {
        return ApiResponse.onSuccess(portfolioService.getOwned(memberId));
    }

    @Operation(summary = "실현 완료된 공모 청약 조회", description = "매도 완료된 공모 청약 목록을 반환합니다.")
    @GetMapping("/realized")
    public ApiResponse<PortfolioRealizedResponse> getRealized(@MemberId Integer memberId) {
        return ApiResponse.onSuccess(portfolioService.getRealized(memberId));
    }

    @Operation(summary = "매월 참여 현황 조회", description = "올해 월별 참여 횟수와 수익률을 반환합니다.")
    @GetMapping("/history")
    public ApiResponse<PortfolioHistoryResponse> getHistory(@MemberId Integer memberId) {
        return ApiResponse.onSuccess(portfolioService.getHistory(memberId));
    }

    @Operation(summary = "포트폴리오 연결", description = "상장 완료된 공모주를 포트폴리오 원장에 자동 등록합니다.")
    @PostMapping
    public ApiResponse<Void> connectPortfolio(@MemberId Integer memberId) {
        portfolioService.connectPortfolio(memberId);
        return ApiResponse.OK;
    }
}
