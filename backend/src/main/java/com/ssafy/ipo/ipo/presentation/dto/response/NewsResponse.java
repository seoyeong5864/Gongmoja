package com.ssafy.ipo.ipo.presentation.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "기업 뉴스 조회 응답")
public class NewsResponse {
    @Schema(description = "뉴스 제목", example = "삼성전자, IPO 시장의 새 지평을 열다")
    private String title;
    
    @Schema(description = "뉴스 요약", example = "이번 공모주 청약에서 역대급 경쟁률을 기록하며...")
    private String summary;
    
    @Schema(description = "뉴스 발행일", example = "2024-03-26")
    private LocalDateTime publishedDate;
    
    @Schema(description = "뉴스 링크", example = "https://news.naver.com/...")
    private String link;
    
    @Schema(description = "뉴스 제공처", example = "네이버뉴스")
    private String publisher;

    @Schema(description = "뉴스 썸네일 이미지 URL")
    private String thumbnailUrl;
}
