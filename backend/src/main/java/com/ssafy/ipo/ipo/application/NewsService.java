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
                    .userAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36")
                    .get();

            Elements newsItems = doc.select(".news_wrap");

            for (Element item : newsItems) {
                try {
                    String title = item.select(".news_tit").attr("title");
                    String link = item.select(".news_tit").attr("href");
                    String summary = item.select(".news_dsc").text();
                    String publisher = item.select(".info_group .info").first().text();
                    String date = item.select(".info_group .info").last().text();
                    
                    String thumbnailUrl = "";
                    Element thumbImg = item.select(".dsc_thumb img").first();
                    if (thumbImg != null) {
                        thumbnailUrl = thumbImg.attr("src");
                    }

                    newsList.add(NewsResponse.builder()
                            .title(title)
                            .link(link)
                            .summary(summary)
                            .publisher(publisher)
                            .publishedDate(date)
                            .thumbnailUrl(thumbnailUrl)
                            .build());

                    // 최대 10개까지만 수집
                    if (newsList.size() >= 10) break;
                } catch (Exception e) {
                    log.error("뉴스 아이템 파싱 실패: " + e.getMessage());
                }
            }
        } catch (IOException e) {
            log.error("네이버 뉴스 크롤링 실패: " + e.getMessage());
        }

        return newsList;
    }
}
