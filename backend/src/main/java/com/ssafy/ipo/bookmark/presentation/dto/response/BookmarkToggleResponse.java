package com.ssafy.ipo.bookmark.presentation.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class BookmarkToggleResponse {
    private boolean isBookmarked;
}
