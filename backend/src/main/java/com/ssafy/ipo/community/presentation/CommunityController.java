package com.ssafy.ipo.community.presentation;

import com.ssafy.ipo.common.presentation.MemberId;
import com.ssafy.ipo.common.presentation.response.ApiResponse;
import com.ssafy.ipo.community.application.CommunityService;
import com.ssafy.ipo.community.presentation.dto.request.PostCreateRequest;
import com.ssafy.ipo.community.presentation.dto.request.PostUpdateRequest;
import com.ssafy.ipo.community.presentation.dto.request.ReplyCreateRequest;
import com.ssafy.ipo.community.presentation.dto.request.ReplyUpdateRequest;
import com.ssafy.ipo.community.presentation.dto.response.PostDetailResponse;
import com.ssafy.ipo.community.presentation.dto.response.PostResponse;
import com.ssafy.ipo.community.presentation.dto.response.ReplyResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Community", description = "커뮤니티 API")
@RestController
@RequestMapping("/api/community")
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;

    @Operation(summary = "게시글 리스트 조회", description = "기업 ID가 있을 경우 해당 기업의 게시글을, 없을 경우 전체 게시글을 최신순으로 조회합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")
    })
    @GetMapping("/posts")
    public ApiResponse<List<PostResponse>> getPosts(
            @Parameter(description = "기업 ID (필터링용)", example = "1")
            @RequestParam(required = false) Integer companyId) {
        return ApiResponse.onSuccess(communityService.getPosts(companyId));
    }

    @Operation(summary = "게시글 상세 조회", description = "게시글 ID에 해당하는 게시글의 상세 내용과 좋아요 여부를 조회합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 게시글")
    })
    @GetMapping("/posts/{postId}")
    public ApiResponse<PostDetailResponse> getPost(
            @Parameter(description = "게시글 ID", example = "1")
            @PathVariable Integer postId,
            @MemberId Integer memberId) {
        return ApiResponse.onSuccess(communityService.getPost(postId, memberId));
    }

    @Operation(summary = "게시글 작성", description = "새로운 게시글을 작성합니다. 성공 시 생성된 게시글 ID를 반환합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "작성 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "잘못된 요청"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 기업")
    })
    @PostMapping("/posts")
    public ApiResponse<Integer> createPost(@RequestBody PostCreateRequest req, @MemberId Integer memberId) {
        return ApiResponse.onSuccess(communityService.createPost(req, memberId));
    }

    @Operation(summary = "게시글 수정", description = "작성자 본인만 게시글의 제목과 내용을 수정할 수 있습니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "수정 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "수정 권한 없음"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 게시글")
    })
    @PutMapping("/posts/{postId}")
    public ApiResponse<String> updatePost(
            @Parameter(description = "게시글 ID", example = "1")
            @PathVariable Integer postId,
            @RequestBody PostUpdateRequest req,
            @MemberId Integer memberId) {
        communityService.updatePost(postId, req, memberId);
        return ApiResponse.onSuccess("게시글이 수정되었습니다.");
    }

    @Operation(summary = "게시글 삭제", description = "작성자 본인만 게시글을 삭제할 수 있습니다. (논리 삭제)")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "삭제 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "삭제 권한 없음"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 게시글")
    })
    @DeleteMapping("/posts/{postId}")
    public ApiResponse<String> deletePost(
            @Parameter(description = "게시글 ID", example = "1")
            @PathVariable Integer postId,
            @MemberId Integer memberId) {
        communityService.deletePost(postId, memberId);
        return ApiResponse.onSuccess("게시글이 삭제되었습니다.");
    }

    @Operation(summary = "댓글 리스트 조회", description = "게시글 ID에 달린 댓글들을 작성순으로 조회합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")
    })
    @GetMapping("/posts/{postId}/replies")
    public ApiResponse<List<ReplyResponse>> getReplies(
            @Parameter(description = "게시글 ID", example = "1")
            @PathVariable Integer postId,
            @MemberId Integer memberId) {
        return ApiResponse.onSuccess(communityService.getReplies(postId, memberId));
    }

    @Operation(summary = "댓글 작성", description = "게시글에 새로운 댓글을 작성합니다. 성공 시 생성된 댓글 ID를 반환합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "작성 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 게시글")
    })
    @PostMapping("/replies")
    public ApiResponse<Integer> createReply(@RequestBody ReplyCreateRequest req, @MemberId Integer memberId) {
        return ApiResponse.onSuccess(communityService.createReply(req, memberId));
    }

    @Operation(summary = "댓글 수정", description = "작성자 본인만 댓글 내용을 수정할 수 있습니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "수정 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "수정 권한 없음"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 댓글")
    })
    @PutMapping("/replies/{replyId}")
    public ApiResponse<String> updateReply(
            @Parameter(description = "댓글 ID", example = "1")
            @PathVariable Integer replyId,
            @RequestBody ReplyUpdateRequest req,
            @MemberId Integer memberId) {
        communityService.updateReply(replyId, req, memberId);
        return ApiResponse.onSuccess("댓글이 수정되었습니다.");
    }

    @Operation(summary = "댓글 삭제", description = "작성자 본인만 댓글을 삭제할 수 있습니다. (논리 삭제)")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "삭제 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "삭제 권한 없음"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 댓글")
    })
    @DeleteMapping("/replies/{replyId}")
    public ApiResponse<String> deleteReply(
            @Parameter(description = "댓글 ID", example = "1")
            @PathVariable Integer replyId,
            @MemberId Integer memberId) {
        communityService.deleteReply(replyId, memberId);
        return ApiResponse.onSuccess("댓글이 삭제되었습니다.");
    }

    @Operation(summary = "게시글 좋아요 토글", description = "게시글의 좋아요 상태를 전환합니다. (좋아요 추가 <-> 취소)")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "전환 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 게시글")
    })
    @PostMapping("/posts/{postId}/like")
    public ApiResponse<String> togglePostLike(
            @Parameter(description = "게시글 ID", example = "1")
            @PathVariable Integer postId,
            @MemberId Integer memberId) {
        communityService.togglePostLike(postId, memberId);
        return ApiResponse.onSuccess("게시글 좋아요 상태가 변경되었습니다.");
    }

    @Operation(summary = "댓글 좋아요 토글", description = "댓글의 좋아요 상태를 전환합니다. (좋아요 추가 <-> 취소)")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "전환 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "존재하지 않는 댓글")
    })
    @PostMapping("/replies/{replyId}/like")
    public ApiResponse<String> toggleReplyLike(
            @Parameter(description = "댓글 ID", example = "1")
            @PathVariable Integer replyId,
            @MemberId Integer memberId) {
        communityService.toggleReplyLike(replyId, memberId);
        return ApiResponse.onSuccess("댓글 좋아요 상태가 변경되었습니다.");
    }
}
