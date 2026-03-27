'use client'

import { useSuspenseQuery, useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchPosts,
  fetchPostDetail,
  fetchReplies,
  createPost,
  updatePost,
  deletePost,
  createReply,
  updateReply,
  deleteReply,
  togglePostLike,
  toggleReplyLike,
} from '@/lib/api/community'
import type { PostListItem, ReplyItem } from '@/types/community'

export const communityKeys = {
  all: ['community'] as const,
  posts: (companyId: number) => [...communityKeys.all, 'posts', companyId] as const,
  post: (postId: number) => [...communityKeys.all, 'post', postId] as const,
  replies: (postId: number) => [...communityKeys.all, 'replies', postId] as const,
}

export function usePosts(companyId: number) {
  return useSuspenseQuery({
    queryKey: communityKeys.posts(companyId),
    queryFn: () => fetchPosts(companyId),
    staleTime: 1000 * 30,
  })
}

export function usePostDetail(postId: number) {
  return useQuery({
    queryKey: communityKeys.post(postId),
    queryFn: () => fetchPostDetail(postId),
    staleTime: 1000 * 60,
  })
}

export function useReplies(postId: number) {
  return useSuspenseQuery({
    queryKey: communityKeys.replies(postId),
    queryFn: () => fetchReplies(postId),
    staleTime: 1000 * 30,
  })
}

export function useUpdatePost(companyId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ postId, title, content }: { postId: number; title: string; content: string }) =>
      updatePost(postId, { title, content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.posts(companyId) })
    },
  })
}

export function useDeletePost(companyId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.posts(companyId) })
    },
  })
}

export function useCreatePost(companyId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.posts(companyId) })
    },
  })
}

export function useCreateReply(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createReply,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.replies(postId) })
      queryClient.invalidateQueries({ queryKey: communityKeys.all })
    },
  })
}

export function useUpdateReply(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ replyId, content }: { replyId: number; content: string }) =>
      updateReply(replyId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.replies(postId) })
    },
  })
}

export function useDeleteReply(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteReply,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.replies(postId) })
      queryClient.invalidateQueries({ queryKey: communityKeys.all })
    },
  })
}

export function useTogglePostLike(companyId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: togglePostLike,
    onMutate: async (postId: number) => {
      await queryClient.cancelQueries({ queryKey: communityKeys.posts(companyId) })
      const previous = queryClient.getQueryData<PostListItem[]>(communityKeys.posts(companyId))
      queryClient.setQueryData<PostListItem[]>(communityKeys.posts(companyId), (old) =>
        old?.map((p) =>
          p.postId === postId
            ? { ...p, isLiked: !p.isLiked, likeCount: p.isLiked ? p.likeCount - 1 : p.likeCount + 1 }
            : p,
        ),
      )
      return { previous }
    },
    onError: (_err, _postId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(communityKeys.posts(companyId), context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.posts(companyId) })
    },
  })
}

export function useToggleReplyLike(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: toggleReplyLike,
    onMutate: async (replyId: number) => {
      await queryClient.cancelQueries({ queryKey: communityKeys.replies(postId) })
      const previous = queryClient.getQueryData<ReplyItem[]>(communityKeys.replies(postId))
      queryClient.setQueryData<ReplyItem[]>(communityKeys.replies(postId), (old) =>
        old?.map((r) =>
          r.replyId === replyId
            ? { ...r, isLiked: !r.isLiked, likeCount: r.isLiked ? r.likeCount - 1 : r.likeCount + 1 }
            : r,
        ),
      )
      return { previous }
    },
    onError: (_err, _replyId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(communityKeys.replies(postId), context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.replies(postId) })
    },
  })
}
