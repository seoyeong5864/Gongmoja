package com.ssafy.ipo.ipo.presentation;

import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.ipo.application.IpoService;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoScheduleResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ipo")
@RequiredArgsConstructor
public class IpoController {

    private final IpoService ipoService;

    @GetMapping("/schedule/weekly")
    public ApiResponse<List<IpoScheduleResponse>> getThisWeekIpoSchedules() {
        List<IpoScheduleResponse> responses = ipoService.getThisWeekIpos();
        return ApiResponse.onSuccess(responses);
    }
}
