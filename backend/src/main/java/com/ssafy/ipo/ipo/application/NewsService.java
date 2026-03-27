package com.ssafy.ipo.ipo.application;

import com.ssafy.ipo.ipo.presentation.dto.response.NewsResponse;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class NewsService {

    /**
     * 기업명으로 네이버 뉴스 검색 결과를 크롤링합니다.
     */
    public List<NewsResponse> getIpoNews(String companyName) {
        List<NewsResponse> newsList = new ArrayList<>();
        String url = String.format("https://search.naver.com/search.naver?where=news&query=%s+공모주&sm=tab_opt&sort=1", companyName);

        try {
            Document doc = Jsoup.connect(url)
                    .userAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36")
                    .timeout(10000)
                    .get();

            // 네이버 최신 뉴스 검색 결과 구조 (Fender Renderer 대응)
            // 1. 구형 구조 (news_area)
            Elements items = doc.select(".news_area");
            
            // 2. 신형 구조 (sds-comps 또는 특정 data 속성 기반)
            if (items.isEmpty()) {
                items = doc.select("div[data-template-id='layout']");
            }

            for (Element item : items) {
                try {
                    // 제목 및 링크 추출
                    Element titleLink = item.selectFirst("a.news_tit, a[target='_blank'][data-heatmap-target*='tit']");
                    // 만약 여전히 안 잡히면 텍스트가 있는 가장 긴 링크 시도
                    if (titleLink == null) {
                        titleLink = item.select("a[href^='http']").stream()
                                .filter(a -> a.text().length() > 10)
                                .findFirst().orElse(null);
                    }
                    
                    if (titleLink == null) continue;

                    String title = titleLink.text();
                    String link = titleLink.attr("href");
                    if (link.startsWith("#")) continue;

                    // 요약 (Summary)
                    String summary = "";
                    Element desc = item.selectFirst(".news_dsc, .dsc_txt_wrap, div[data-sds-comp='EllipsisText']");
                    if (desc != null) {
                        summary = desc.text();
                    }

                    // 언론사 (Publisher)
                    String publisher = "";
                    Element press = item.selectFirst(".info_group a.press, .info_group .info, .sds-comps-profile-source-name");
                    if (press != null) {
                        publisher = press.text().trim();
                    }

                    // 날짜 (Date)
                    String date = "";
                    Elements infos = item.select(".info_group .info, .sds-comps-profile-source-date");
                    if (!infos.isEmpty()) {
                        date = infos.last().text();
                    }

                    // 썸ney일 (Thumbnail)
                    String thumbnailUrl = "";
                    Element img = item.selectFirst("img.thumb, img.api_get, img[data-sds-comp='RectangleImage']");
                    if (img == null) {
                        // 부모나 형제 요소에서 찾기 (가끔 구조가 분리됨)
                        Element parent = item.parent();
                        if (parent != null) {
                            img = parent.selectFirst("img");
                        }
                    }
                    
                    if (img != null) {
                        thumbnailUrl = img.attr("src");
                        if (thumbnailUrl.isEmpty()) thumbnailUrl = img.attr("data-src");
                    }

                    newsList.add(NewsResponse.builder()
                            .title(title)
                            .link(link)
                            .summary(summary)
                            .publisher(publisher)
                            .publishedDate(date)
                            .thumbnailUrl(thumbnailUrl)
                            .build());

                    if (newsList.size() >= 10) break;
                } catch (Exception e) {
                    log.warn("기사 파싱 실패 (건너뜀): {}", e.getMessage());
                }
            }
        } catch (IOException e) {
            log.error("뉴스 크롤링 오류: {}", e.getMessage());
        }

        return newsList;
    }
}
