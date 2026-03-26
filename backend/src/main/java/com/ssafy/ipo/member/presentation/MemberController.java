package com.ssafy.ipo.member.presentation;

import com.ssafy.ipo.common.presentation.MemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.member.application.MemberService;
import com.ssafy.ipo.member.presentation.dto.MemberNameResponse;
import com.ssafy.ipo.member.presentation.dto.NicknameChangeRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Member", description = "회원 API")
@RestController
@RequestMapping("/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @Operation(summary = "내 이름 조회", description = "로그인한 회원의 이름을 조회합니다.")
    @GetMapping("/name")
    public ApiResponse<MemberNameResponse> getMyName(@MemberId Integer memberId) {
        String name = memberService.getMemberName(memberId);
        return ApiResponse.onSuccess(new MemberNameResponse(name));
    }

    @Operation(summary = "닉네임 변경", description = "회원의 닉네임을 변경합니다.")
    @PatchMapping("/nickname")
    public ApiResponse<Void> changeNickname(
            @MemberId Integer memberId,
            @RequestBody NicknameChangeRequest request) {
        memberService.changeNickname(memberId, request.nickname());
        return ApiResponse.OK;
    }
}
