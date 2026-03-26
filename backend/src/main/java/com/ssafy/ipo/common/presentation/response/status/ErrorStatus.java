package com.ssafy.ipo.common.presentation.response.status;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;


@Getter
@RequiredArgsConstructor
public enum ErrorStatus {
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "COMMON500", "서버 에러, 관리자에게 문의 바랍니다."),
    BAD_REQUEST(HttpStatus.BAD_REQUEST, "COMMON400", "잘못된 요청입니다."),

    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "AUTH401", "인증이 필요합니다."),
    TOKEN_EXPIRED(HttpStatus.UNAUTHORIZED, "AUTH4011", "만료된 토큰입니다."),
    KAKAO_AUTH_FAILED(HttpStatus.BAD_REQUEST, "AUTH4001", "카카오 인증에 실패했습니다."),
    MEMBER_NOT_FOUND(HttpStatus.NOT_FOUND, "MEMBER404", "존재하지 않는 회원입니다."),

    BADGE_NOT_EARNED(HttpStatus.BAD_REQUEST, "BADGE4001", "획득하지 않은 뱃지입니다."),
    BADGE_NOT_FOUND(HttpStatus.NOT_FOUND, "BADGE404", "존재하지 않는 뱃지입니다."),

    POST_NOT_FOUND(HttpStatus.NOT_FOUND, "COMMUNITY4041", "존재하지 않는 게시글입니다."),
    REPLY_NOT_FOUND(HttpStatus.NOT_FOUND, "COMMUNITY4042", "존재하지 않는 댓글입니다."),
    UNAUTHORIZED_MODIFICATION(HttpStatus.FORBIDDEN, "COMMUNITY403", "수정/삭제 권한이 없습니다."),
    COMPANY_NOT_FOUND(HttpStatus.NOT_FOUND, "IPO404", "존재하지 않는 기업입니다."),
    NICKNAME_DUPLICATED(HttpStatus.CONFLICT, "MEMBER4091", "이미 사용 중인 닉네임입니다."),
    NICKNAME_INVALID(HttpStatus.BAD_REQUEST, "MEMBER4001", "닉네임은 1자 이상 15자 이하여야 합니다."),

    IPO_NOT_FOUND(HttpStatus.NOT_FOUND, "IPO404", "존재하지 않는 공모주입니다.")
    ;
    private final HttpStatus httpStatus;
    private final String code;
    private final String message;

}