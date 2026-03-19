package com.ssafy.ipo.bookmark.presentation;

import com.ssafy.ipo.bookmark.application.BookmarkService;
import com.ssafy.ipo.bookmark.presentation.dto.response.BookmarkToggleResponse;
import com.ssafy.ipo.common.presentation.MemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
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
