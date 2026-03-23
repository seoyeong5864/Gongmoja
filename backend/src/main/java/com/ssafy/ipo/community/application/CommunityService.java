package com.ssafy.ipo.community.application;

import com.ssafy.ipo.common.presentation.response.exception.GeneralException;
import com.ssafy.ipo.common.presentation.response.status.ErrorStatus;
import com.ssafy.ipo.community.domain.CommentLike;
import com.ssafy.ipo.community.infrastructure.CommentLikeRepository;
import com.ssafy.ipo.community.domain.Post;
import com.ssafy.ipo.community.domain.PostLike;
import com.ssafy.ipo.community.infrastructure.PostLikeRepository;
import com.ssafy.ipo.community.infrastructure.PostRepository;
import com.ssafy.ipo.community.domain.Reply;
import com.ssafy.ipo.community.infrastructure.ReplyRepository;
import com.ssafy.ipo.community.presentation.dto.request.PostCreateRequest;
import com.ssafy.ipo.community.presentation.dto.request.PostUpdateRequest;
import com.ssafy.ipo.community.presentation.dto.request.ReplyCreateRequest;
import com.ssafy.ipo.community.presentation.dto.request.ReplyUpdateRequest;
import com.ssafy.ipo.community.presentation.dto.response.PostDetailResponse;
import com.ssafy.ipo.community.presentation.dto.response.PostResponse;
import com.ssafy.ipo.community.presentation.dto.response.ReplyResponse;
import com.ssafy.ipo.ipo.domain.Company;
import com.ssafy.ipo.ipo.domain.CompanyRepository;
import com.ssafy.ipo.member.domain.Member;
import com.ssafy.ipo.member.domain.MemberRepository;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CommunityService {

    private final PostRepository postRepository;
    private final ReplyRepository replyRepository;
    private final PostLikeRepository postLikeRepository;
    private final CommentLikeRepository commentLikeRepository;
    private final MemberRepository memberRepository;
    private final CompanyRepository companyRepository;

    public List<PostResponse> getPosts(Integer companyId) {

        if(companyId == null) {
            throw new GeneralException(ErrorStatus.COMPANY_NOT_FOUND);
        }

        List<Post> posts = postRepository.findAllActiveByCompanyId(companyId);

        return posts.stream()
                .map(PostResponse::from)
                .collect(Collectors.toList());
    }

    public PostDetailResponse getPost(Integer postId, Integer memberId) {
        Post post = postRepository.findByPostIdAndIsDeletedFalse(postId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.POST_NOT_FOUND));

        boolean isLiked = false;
        if (memberId != null) {
            isLiked = postLikeRepository.findByPostPostIdAndMemberMemberId(postId, memberId).isPresent();
        }

        return PostDetailResponse.of(post, isLiked);
    }

    @Transactional
    public Integer createPost(PostCreateRequest req, Integer memberId) {

        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));

        Company company = companyRepository.findById(req.companyId())
                .orElseThrow(() -> new GeneralException(ErrorStatus.COMPANY_NOT_FOUND));

        Post post = Post.builder()
                .company(company)
                .member(member)
                .title(req.title())
                .content(req.content())
                .build();

        return postRepository.save(post).getPostId();
    }

    @Transactional
    public void updatePost(Integer postId, PostUpdateRequest req, Integer memberId) {
        Post post = postRepository.findByPostIdAndIsDeletedFalse(postId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.POST_NOT_FOUND));

        if (!post.getMember().getMemberId().equals(memberId)) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED_MODIFICATION);
        }

        post.update(req.title(), req.content());
    }

    @Transactional
    public void deletePost(Integer postId, Integer memberId) {
        Post post = postRepository.findByPostIdAndIsDeletedFalse(postId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.POST_NOT_FOUND));

        if (!post.getMember().getMemberId().equals(memberId)) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED_MODIFICATION);
        }

        post.delete();
    }

    public List<ReplyResponse> getReplies(Integer postId, Integer memberId) {
        List<Reply> replies = replyRepository.findAllByPostPostIdAndIsDeletedFalseOrderByCreatedAtAsc(postId);

        return replies.stream()
                .map(reply -> {
                    boolean isLiked = false;
                    if (memberId != null) {
                        isLiked = commentLikeRepository.findByReplyReplyIdAndMemberMemberId(reply.getReplyId(), memberId)
                                .isPresent();
                    }
                    return ReplyResponse.of(reply, isLiked);
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public Integer createReply(ReplyCreateRequest req, Integer memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));
        Post post = postRepository.findByPostIdAndIsDeletedFalse(req.postId())
                .orElseThrow(() -> new GeneralException(ErrorStatus.POST_NOT_FOUND));

        Reply reply = Reply.builder()
                .post(post)
                .member(member)
                .content(req.content())
                .build();

        post.incrementCommentCount();
        return replyRepository.save(reply).getReplyId();
    }

    @Transactional
    public void updateReply(Integer replyId, ReplyUpdateRequest req, Integer memberId) {
        Reply reply = replyRepository.findByReplyIdAndIsDeletedFalse(replyId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.REPLY_NOT_FOUND));

        if (!reply.getMember().getMemberId().equals(memberId)) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED_MODIFICATION);
        }

        reply.update(req.content());
    }

    @Transactional
    public void deleteReply(Integer replyId, Integer memberId) {
        Reply reply = replyRepository.findByReplyIdAndIsDeletedFalse(replyId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.REPLY_NOT_FOUND));

        if (!reply.getMember().getMemberId().equals(memberId)) {
            throw new GeneralException(ErrorStatus.UNAUTHORIZED_MODIFICATION);
        }

        reply.delete();
        reply.getPost().decrementCommentCount();
    }

    @Transactional
    public void togglePostLike(Integer postId, Integer memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));
        Post post = postRepository.findByPostIdAndIsDeletedFalse(postId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.POST_NOT_FOUND));

        postLikeRepository.findByPostPostIdAndMemberMemberId(postId, memberId)
                .ifPresentOrElse(
                        like -> {
                            postLikeRepository.delete(like);
                            post.decrementLikeCount();
                        },
                        () -> {
                            PostLike like = PostLike.of(post, member);
                            postLikeRepository.save(like);
                            post.incrementLikeCount();
                        }
                );
    }

    @Transactional
    public void toggleReplyLike(Integer replyId, Integer memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.MEMBER_NOT_FOUND));
        Reply reply = replyRepository.findByReplyIdAndIsDeletedFalse(replyId)
                .orElseThrow(() -> new GeneralException(ErrorStatus.REPLY_NOT_FOUND));

        commentLikeRepository.findByReplyReplyIdAndMemberMemberId(replyId, memberId)
                .ifPresentOrElse(
                        like -> {
                            commentLikeRepository.delete(like);
                            reply.decrementLikeCount();
                        },
                        () -> {
                            CommentLike like = CommentLike.of(reply, member);
                            commentLikeRepository.save(like);
                            reply.incrementLikeCount();
                        }
                );
    }
}
