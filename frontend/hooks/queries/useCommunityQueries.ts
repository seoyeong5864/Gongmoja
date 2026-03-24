'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchPosts,
  fetchReplies,
  createPost,
  createReply,
  updateReply,
  deleteReply,
  togglePostLike,
  toggleReplyLike,
} from '@/lib/api/community'

export const communityKeys = {
  all: ['community'] as const,
  posts: (companyId: number) => [...communityKeys.all, 'posts', companyId] as const,
  replies: (postId: number) => [...communityKeys.all, 'replies', postId] as const,
}

export function usePosts(companyId: number) {
  return useQuery({
    queryKey: communityKeys.posts(companyId),
    queryFn: () => fetchPosts(companyId),
    staleTime: 1000 * 30,
  })
}

export function useReplies(postId: number, enabled: boolean) {
  return useQuery({
    queryKey: communityKeys.replies(postId),
    queryFn: () => fetchReplies(postId),
    enabled,
    staleTime: 1000 * 30,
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.posts(companyId) })
    },
  })
}

export function useToggleReplyLike(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: toggleReplyLike,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.replies(postId) })
    },
  })
}
