package com.ssafy.ipo.ipo.presentation;

import com.ssafy.ipo.common.presentation.OptionalMemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.ipo.application.IpoService;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoScheduleResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "IPO", description = "공모주 API")
@RestController
@RequestMapping("/api/ipo")
@RequiredArgsConstructor
public class IpoController {

    private final IpoService ipoService;

    @Operation(
            summary = "이번주 공모주 일정 조회",
            description = "이번 주(월~금) 기간에 해당하는 공모주 일정(청약, 환불, 상장)을 카드 UI 단위로 분리하여 반환합니다. "
                    + "D-Day는 한국 시간(KST) 기준으로 계산되며, "
                    + "증권사별 경쟁률은 실시간 경쟁률 우선, 없을 경우 예상 경쟁률로 반환됩니다."
    )
    @GetMapping("/schedule/weekly")
    public ApiResponse<List<IpoScheduleResponse>> getThisWeekIpoSchedules(
            @OptionalMemberId Integer memberId) {
        List<IpoScheduleResponse> responses = ipoService.getThisWeekIpos(memberId);
        return ApiResponse.onSuccess(responses);
    }
}
