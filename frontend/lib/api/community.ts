import { apiBrowser } from '@/lib/api-client-browser'
import type { SpringApiResponse } from '@/types/api'
import type { PostListItem, PostDetail, ReplyItem } from '@/types/community'

export async function fetchPosts(companyId: number): Promise<PostListItem[]> {
  const res = await apiBrowser.get<SpringApiResponse<PostListItem[]>>(
    `/community/posts?companyId=${companyId}`,
  )
  return res.result
}

export async function fetchPostDetail(postId: number): Promise<PostDetail> {
  const res = await apiBrowser.get<SpringApiResponse<PostDetail>>(
    `/community/posts/${postId}`,
  )
  return res.result
}

export async function fetchReplies(postId: number): Promise<ReplyItem[]> {
  const res = await apiBrowser.get<SpringApiResponse<ReplyItem[]>>(
    `/community/posts/${postId}/replies`,
  )
  return res.result
}

export async function createPost(data: {
  companyId: number
  title: string
  content: string
}): Promise<number> {
  const res = await apiBrowser.post<SpringApiResponse<number>>('/community/posts', data)
  return res.result
}

export async function createReply(data: { postId: number; content: string }): Promise<number> {
  const res = await apiBrowser.post<SpringApiResponse<number>>('/community/replies', data)
  return res.result
}

export async function updateReply(replyId: number, content: string): Promise<void> {
  await apiBrowser.put<SpringApiResponse<string>>(`/community/replies/${replyId}`, { content })
}

export async function deleteReply(replyId: number): Promise<void> {
  await apiBrowser.delete<SpringApiResponse<string>>(`/community/replies/${replyId}`)
}

export async function updatePost(postId: number, data: { title: string; content: string }): Promise<void> {
  await apiBrowser.put<SpringApiResponse<string>>(`/community/posts/${postId}`, data)
}

export async function deletePost(postId: number): Promise<void> {
  await apiBrowser.delete<SpringApiResponse<string>>(`/community/posts/${postId}`)
}

export async function togglePostLike(postId: number): Promise<void> {
  await apiBrowser.post<SpringApiResponse<string>>(`/community/posts/${postId}/like`, {})
}

export async function toggleReplyLike(replyId: number): Promise<void> {
  await apiBrowser.post<SpringApiResponse<string>>(`/community/replies/${replyId}/like`, {})
}
