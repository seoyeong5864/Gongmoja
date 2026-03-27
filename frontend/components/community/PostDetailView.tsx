'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Heart, User, CornerDownRight, MoreHorizontal, Pencil, Trash2, X } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/utils/format'
import { getBadgeColorByName } from '@/lib/utils/badge-color'
import {
  usePostDetail,
  useReplies,
  useCreateReply,
  useUpdateReply,
  useDeleteReply,
  useToggleReplyLike,
  communityKeys,
} from '@/hooks/queries/useCommunityQueries'
import { useMemberName } from '@/hooks/queries/useMemberQueries'
import { apiBrowser } from '@/lib/api-client-browser'
import { updatePost, deletePost } from '@/lib/api/community'
import type { SpringApiResponse } from '@/types/api'
import type { PostDetail } from '@/types/community'

function renderContent(content: string) {
  const parts = content.split(/(@\S+)/g)
  return parts.map((part, i) =>
    part.startsWith('@') ? (
      <span key={i} className="font-medium text-blue-500">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

function ReplySection({
  postId,
  currentUserNickname,
}: {
  postId: number
  currentUserNickname?: string
}) {
  const { data: replies } = useReplies(postId)
  const [inputValue, setInputValue] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const createReply = useCreateReply(postId)
  const updateReply = useUpdateReply(postId)
  const deleteReply = useDeleteReply(postId)
  const toggleLike = useToggleReplyLike(postId)

  useEffect(() => {
    if (openMenuId === null) return

    const handleOutsideClick = () => setOpenMenuId(null)
    document.addEventListener('click', handleOutsideClick)

    return () => document.removeEventListener('click', handleOutsideClick)
  }, [openMenuId])

  const isReplyMode = inputValue.startsWith('@')

  const handleReply = (username: string) => {
    setInputValue(`@${username} `)
    window.setTimeout(() => {
      if (!inputRef.current) return
      inputRef.current.focus()
      inputRef.current.setSelectionRange(inputRef.current.value.length, inputRef.current.value.length)
    }, 50)
  }

  const handleSubmit = () => {
    const text = inputValue.trim()
    if (!text) return

    createReply.mutate(
      { postId, content: text },
      {
        onSuccess: () => setInputValue(''),
      },
    )
  }

  const handleEditSave = () => {
    if (editingId === null) return

    const trimmedContent = editContent.trim()
    if (!trimmedContent) return

    updateReply.mutate(
      { replyId: editingId, content: trimmedContent },
      {
        onSuccess: () => {
          setEditingId(null)
          setEditContent('')
        },
      },
    )
  }

  const handleDeleteConfirm = () => {
    if (deletingId === null) return

    deleteReply.mutate(deletingId, {
      onSuccess: () => setDeletingId(null),
    })
  }

  return (
    <div className="border-t border-gray-100 px-4 pt-4">
      <p className="mb-3 text-xs font-medium text-gray-500">댓글 {replies.length}개</p>

      <div className="flex items-center gap-2">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-200">
          <User className="size-4 text-gray-500" />
        </div>
        <div className="flex flex-1 items-center gap-2 rounded-xl bg-gray-100 px-3 py-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="댓글을 입력해주세요"
            className={cn(
              'flex-1 bg-transparent text-xs outline-none placeholder:text-gray-400',
              isReplyMode ? 'text-blue-500' : 'text-gray-700',
            )}
          />
        </div>
        <button
          onClick={handleSubmit}
          disabled={createReply.isPending}
          className="rounded-xl bg-blue-500 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          등록
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-4 pb-6">
        {replies.map((reply) => {
          const isAuthor = currentUserNickname != null && reply.authorNickname === currentUserNickname

          return (
            <div key={reply.replyId} className="flex gap-2.5">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-200">
                <User className="size-4 text-gray-500" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-800">{reply.authorNickname}</span>
                    {reply.authorBadgeName && (() => {
                      const c = getBadgeColorByName(reply.authorBadgeName)
                      return (
                        <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', c.bg, c.text)}>
                          {reply.authorBadgeName}
                        </span>
                      )
                    })()}
                    {isAuthor && (
                      <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">작성자</span>
                    )}
                    <span className="text-xs text-gray-400">{formatRelativeTime(reply.createdAt)}</span>
                  </div>

                  {isAuthor ? (
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setOpenMenuId((prev) => (prev === reply.replyId ? null : reply.replyId))
                        }}
                      >
                        <MoreHorizontal className="size-4 text-gray-400" />
                      </button>

                      {openMenuId === reply.replyId && (
                        <div
                          className="absolute right-0 top-5 z-20 min-w-25 rounded-xl bg-white py-1 shadow-lg ring-1 ring-gray-100"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => {
                              setEditingId(reply.replyId)
                              setEditContent(reply.content)
                              setOpenMenuId(null)
                            }}
                            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                          >
                            <Pencil className="size-4 text-gray-400" />
                            수정
                          </button>
                          <div className="mx-3 h-px bg-gray-100" />
                          <button
                            onClick={() => {
                              setDeletingId(reply.replyId)
                              setOpenMenuId(null)
                            }}
                            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                          >
                            <Trash2 className="size-4 text-gray-400" />
                            삭제
                          </button>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>

                {editingId === reply.replyId ? (
                  <div className="mt-1.5">
                    <div className="flex items-center gap-2 rounded-xl bg-gray-100 px-3 py-2">
                      <input
                        autoFocus
                        type="text"
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleEditSave()
                          if (e.key === 'Escape') {
                            setEditingId(null)
                            setEditContent('')
                          }
                        }}
                        className="flex-1 bg-transparent text-xs text-gray-700 outline-none"
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-xs text-blue-500">취소하려면 Esc를 누르세요</span>
                      <button
                        onClick={handleEditSave}
                        disabled={updateReply.isPending}
                        className="rounded-lg bg-blue-500 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
                      >
                        저장
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-0.5 text-xs text-slate-700">{renderContent(reply.content)}</p>
                )}

                <div className="mt-1.5 flex items-center gap-3">
                  <button onClick={() => toggleLike.mutate(reply.replyId)} className="flex items-center gap-0.5">
                    <Heart
                      className={cn(
                        'size-3 transition-colors',
                        reply.isLiked ? 'fill-rose-500 text-rose-500' : 'text-gray-400',
                      )}
                    />
                    {reply.likeCount > 0 && (
                      <span className={cn('text-xs', reply.isLiked ? 'text-rose-500' : 'text-gray-400')}>
                        {reply.likeCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => handleReply(reply.authorNickname)}
                    className="flex items-center gap-1 text-xs text-gray-400 hover:text-blue-500"
                  >
                    <CornerDownRight className="size-3" />
                    답글달기
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {deletingId !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-6 pb-8">
          <div className="w-full max-w-97.5 rounded-2xl bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">이 댓글을 삭제할까요?</h3>
            <p className="mt-1 text-sm text-gray-500">삭제한 댓글은 다시 되살릴 수 없어요.</p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-200"
              >
                닫기
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleteReply.isPending}
                className="flex-1 rounded-xl bg-rose-400 py-3 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                삭제하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

interface PostDetailViewProps {
  postId: number
  isLoggedIn: boolean
}

export function PostDetailView({ postId, isLoggedIn }: PostDetailViewProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: post } = usePostDetail(postId)
  const { data: currentUserNickname } = useMemberName(isLoggedIn)

  const [openPostMenu, setOpenPostMenu] = useState(false)
  const [editingPost, setEditingPost] = useState<{ title: string; content: string } | null>(null)
  const [deletingPost, setDeletingPost] = useState(false)

  useEffect(() => {
    if (!openPostMenu) return
    const handler = () => setOpenPostMenu(false)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [openPostMenu])

  const updatePostMutation = useMutation({
    mutationFn: (data: { title: string; content: string }) => updatePost(postId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.post(postId) })
      setEditingPost(null)
    },
  })

  const deletePostMutation = useMutation({
    mutationFn: () => deletePost(postId),
    onSuccess: () => router.back(),
  })

  const toggleLike = useMutation({
    mutationFn: () => apiBrowser.post<SpringApiResponse<string>>(`/community/posts/${postId}/like`, {}),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: communityKeys.post(postId) })
      const previous = queryClient.getQueryData<PostDetail>(communityKeys.post(postId))
      queryClient.setQueryData<PostDetail>(communityKeys.post(postId), (old) =>
        old
          ? { ...old, isLiked: !old.isLiked, likeCount: old.isLiked ? old.likeCount - 1 : old.likeCount + 1 }
          : old,
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(communityKeys.post(postId), context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.post(postId) })
    },
  })

  if (!post) return null

  const isPostAuthor = currentUserNickname != null && post.authorNickname === currentUserNickname

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex shrink-0 items-center border-b border-gray-100 bg-white px-4 py-3">
        <button
          onClick={() => router.back()}
          className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <ChevronLeft className="size-5 text-gray-700" />
        </button>
        <h1 className="flex-1 text-center text-base font-bold text-gray-900">커뮤니티</h1>
        <div className="size-8" />
      </header>

      <main className="scrollbar-hide flex-1 overflow-y-auto bg-white">
        <div className="px-4 py-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-200">
                <User className="size-5 text-gray-500" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-semibold text-slate-800">{post.authorNickname}</p>
                  {post.authorBadgeName && (() => {
                    const c = getBadgeColorByName(post.authorBadgeName)
                    return (
                      <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', c.bg, c.text)}>
                        {post.authorBadgeName}
                      </span>
                    )
                  })()}
                </div>
                <p className="text-xs text-gray-400">{formatRelativeTime(post.createdAt)}</p>
              </div>
            </div>

            {isPostAuthor && (
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setOpenPostMenu((prev) => !prev)
                  }}
                  className="flex size-8 items-center justify-center"
                >
                  <MoreHorizontal className="size-4 text-gray-400" />
                </button>
                {openPostMenu && (
                  <div
                    className="absolute right-0 top-8 z-20 min-w-25 rounded-xl bg-white py-1 shadow-lg ring-1 ring-gray-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => {
                        setEditingPost({ title: post.title ?? '', content: post.content })
                        setOpenPostMenu(false)
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                    >
                      <Pencil className="size-4 text-gray-400" />
                      수정
                    </button>
                    <div className="mx-3 h-px bg-gray-100" />
                    <button
                      onClick={() => {
                        setDeletingPost(true)
                        setOpenPostMenu(false)
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                    >
                      <Trash2 className="size-4 text-gray-400" />
                      삭제
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {post.title && <h2 className="mt-4 text-base font-bold text-slate-900">{post.title}</h2>}
          <p className={cn('text-sm leading-relaxed text-slate-700', post.title ? 'mt-2' : 'mt-4')}>
            {post.content}
          </p>

          <div className="mt-4 flex items-center gap-1">
            <button onClick={() => toggleLike.mutate()} className="flex items-center gap-1">
              <Heart
                className={cn(
                  'size-4 transition-colors',
                  post.isLiked ? 'fill-rose-500 text-rose-500' : 'text-gray-400',
                )}
              />
              <span className="text-xs text-gray-400">{post.likeCount}</span>
            </button>
          </div>
        </div>

        <Suspense fallback={<div className="px-4 py-3 text-center text-xs text-gray-400">댓글 로딩 중...</div>}>
          <ReplySection postId={postId} currentUserNickname={currentUserNickname} />
        </Suspense>
      </main>

      {/* 게시글 수정 composer */}
      {editingPost !== null && (
        <div className="fixed inset-0 z-50 flex justify-center">
          <div className="flex h-full w-full max-w-107.5 flex-col bg-white">
            <div className="flex shrink-0 items-center border-b border-gray-100 px-4 py-3">
              <span className="flex-1 text-sm font-semibold text-slate-800">게시글 수정</span>
              <button
                onClick={() => setEditingPost(null)}
                className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
              >
                <X className="size-5 text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <input
                type="text"
                value={editingPost.title}
                onChange={(e) => setEditingPost((prev) => prev ? { ...prev, title: e.target.value } : null)}
                placeholder="(선택) 제목을 입력해주세요"
                className="w-full text-sm font-semibold text-slate-800 outline-none placeholder:font-normal placeholder:text-gray-400"
              />
              <textarea
                value={editingPost.content}
                onChange={(e) => setEditingPost((prev) => prev ? { ...prev, content: e.target.value } : null)}
                placeholder="내용을 입력해주세요"
                rows={10}
                maxLength={2000}
                className="mt-3 w-full resize-none text-sm leading-relaxed text-slate-700 outline-none placeholder:text-gray-400"
              />
            </div>
            <div className="shrink-0 border-t border-gray-100 px-4 pb-6 pt-3">
              <div className="flex items-center justify-end">
                <button
                  onClick={() => updatePostMutation.mutate(editingPost)}
                  disabled={!editingPost.content.trim() || updatePostMutation.isPending}
                  className={cn(
                    'rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors',
                    editingPost.content.trim() ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-gray-200 text-gray-400',
                  )}
                >
                  저장
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 게시글 삭제 확인 모달 */}
      {deletingPost && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-6 pb-8">
          <div className="w-full max-w-97.5 rounded-2xl bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">이 게시글을 삭제할까요?</h3>
            <p className="mt-1 text-sm text-gray-500">삭제한 게시글은 다시 되살릴 수 없어요.</p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setDeletingPost(false)}
                className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-200"
              >
                닫기
              </button>
              <button
                onClick={() => deletePostMutation.mutate()}
                disabled={deletePostMutation.isPending}
                className="flex-1 rounded-xl bg-rose-400 py-3 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                삭제하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
