package com.ssafy.ipo.ipo.application;

import com.ssafy.ipo.ipo.presentation.dto.response.NewsResponse;
import java.time.LocalDateTime;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

@Slf4j
@Service
@RequiredArgsConstructor
public class NewsService {

    @Value("${naver.client-id}")
    private String clientId;

    @Value("${naver.client-secret}")
    private String clientSecret;

    private final RestTemplate restTemplate = new RestTemplate();

    /**
     * 네이버 뉴스 검색 API를 사용하여 기업 공모주 뉴스를 조회합니다.
     */
    public List<NewsResponse> getIpoNews(String companyName) {
        String query = companyName + " 공모주";
        
        String url = UriComponentsBuilder.fromHttpUrl("https://openapi.naver.com/v1/search/news.json")
                .queryParam("query", query)
                .queryParam("display", 10)
                .queryParam("start", 1)
                .queryParam("sort", "sim") // sim: 유사도순, date: 날짜순
                .build()
                .toUriString();

        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Naver-Client-Id", clientId);
        headers.set("X-Naver-Client-Secret", clientSecret);

        try {
            HttpEntity<String> entity = new HttpEntity<>(headers);
            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.GET, entity, Map.class);

            if (response.getBody() != null && response.getBody().containsKey("items")) {
                List<Map<String, String>> items = (List<Map<String, String>>) response.getBody().get("items");
                List<NewsResponse> newsList = new ArrayList<>();

                for (Map<String, String> item : items) {
                    // API 응답의 HTML 태그 제거 (<b>태그 등)
                    String title = item.get("title").replaceAll("<[^>]*>", "");
                    String summary = item.get("description").replaceAll("<[^>]*>", "");

                    LocalDateTime publishedDateTime = parsePubDate(item.get("pubDate"));

                    newsList.add(NewsResponse.builder()
                            .title(title)
                            .link(item.get("link")) // originallink 대신 네이버 제공 link 사용 권장
                            .summary(summary)
                            .publisher("") // API는 신문사 정보를 별도 필드로 주지 않음 (필요 시 link 파싱)
                            .publishedDate(publishedDateTime) // LocalDateTime으로 변경
                            .thumbnailUrl("") // 네이버 뉴스 API는 썸네일을 제공하지 않음
                            .build());
                }
                return newsList;
            }
        } catch (Exception e) {
            log.error("네이버 뉴스 API 호출 실패: {}", e.getMessage());
        }

        return Collections.emptyList();
    }

    // 날짜 파싱 메서드
    private LocalDateTime parsePubDate(String pubDate) {
        try {
            // RFC 1123 형식 파서: "Tue, 17 Mar 2026 17:31:00 +0900"
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("EEE, dd MMM yyyy HH:mm:ss Z",
                    Locale.ENGLISH);
            ZonedDateTime zonedDateTime = ZonedDateTime.parse(pubDate, formatter);
            return zonedDateTime.toLocalDateTime();
        } catch (Exception e) {
            log.error("날짜 파싱 실패: {}", pubDate, e);
            return LocalDateTime.now(); // 파싱 실패 시 현재 시간 반환
        }
    }
}
