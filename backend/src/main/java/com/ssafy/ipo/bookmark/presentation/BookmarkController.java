package com.ssafy.ipo.bookmark.presentation;

import com.ssafy.ipo.bookmark.application.BookmarkService;
import com.ssafy.ipo.bookmark.presentation.dto.response.BookmarkToggleResponse;
import com.ssafy.ipo.common.presentation.MemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.ipo.presentation.dto.response.IpoScheduleResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Bookmark", description = "공모주 북마크 API")
@RestController
@RequestMapping("/api/bookmarks")
@RequiredArgsConstructor
public class BookmarkController {

        private final BookmarkService bookmarkService;

        @Operation(summary = "북마크한 공모주 목록 조회", description = "로그인한 사용자가 북마크한 공모주 목록을 조회합니다.")
        @GetMapping
        public ApiResponse<List<IpoScheduleResponse.IpoData>> getBookmarkedIpos(
                        @MemberId Integer memberId) {
                return ApiResponse.onSuccess(bookmarkService.getBookmarkedIpos(memberId));
        }

        @Operation(summary = "공모주 북마크 토글", description = "공모주를 북마크합니다. 이미 북마크된 상태면 해제하고, 아니면 등록합니다.")
        @PostMapping("/{ipoId}")
        public ApiResponse<BookmarkToggleResponse> toggleBookmark(
                        @MemberId Integer memberId,
                        @PathVariable Integer ipoId) {
                boolean bookmarked = bookmarkService.toggleBookmark(memberId, ipoId);
                return ApiResponse.onSuccess(BookmarkToggleResponse.builder()
                                .isBookmarked(bookmarked)
                                .build());
        }
}
