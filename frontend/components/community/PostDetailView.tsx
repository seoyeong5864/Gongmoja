'use client'

import { Suspense, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Heart, User, CornerDownRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/utils/format'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usePostDetail, useReplies, useCreateReply, useToggleReplyLike, communityKeys } from '@/hooks/queries/useCommunityQueries'
import { apiBrowser } from '@/lib/api-client-browser'
import type { SpringApiResponse } from '@/types/api'

function renderContent(content: string) {
  const parts = content.split(/(@\S+)/g)
  return parts.map((part, i) =>
    part.startsWith('@')
      ? <span key={i} className="font-medium text-blue-500">{part}</span>
      : <span key={i}>{part}</span>
  )
}

function ReplySection({ postId }: { postId: number }) {
  const { data: replies } = useReplies(postId)
  const [inputValue, setInputValue] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)
  const createReply = useCreateReply(postId)
  const toggleLike = useToggleReplyLike(postId)

  const isReplyMode = inputValue.startsWith('@')

  const handleReply = (username: string) => {
    setInputValue(`@${username} `)
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus()
        inputRef.current.setSelectionRange(inputRef.current.value.length, inputRef.current.value.length)
      }
    }, 50)
  }

  const handleSubmit = () => {
    const text = inputValue.trim()
    if (!text) return
    createReply.mutate({ postId, content: text }, { onSuccess: () => setInputValue('') })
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
            placeholder="댓글로 의견을 남겨보세요"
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
          남기기
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-4 pb-6">
        {replies.map((reply) => (
          <div key={reply.replyId} className="flex gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-200">
              <User className="size-4 text-gray-500" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-800">{reply.authorNickname}</span>
                <span className="text-xs text-gray-400">{formatRelativeTime(reply.createdAt)}</span>
              </div>
              <p className="mt-0.5 text-xs text-slate-700">{renderContent(reply.content)}</p>
              <div className="mt-1.5 flex items-center gap-3">
                <button onClick={() => toggleLike.mutate(reply.replyId)} className="flex items-center gap-0.5">
                  <Heart className={cn('size-3 transition-colors', reply.isLiked ? 'fill-rose-500 text-rose-500' : 'text-gray-400')} />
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
        ))}
      </div>
    </div>
  )
}

interface PostDetailViewProps {
  postId: number
}

export function PostDetailView({ postId }: PostDetailViewProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: post } = usePostDetail(postId)

  const toggleLike = useMutation({
    mutationFn: () => apiBrowser.post<SpringApiResponse<string>>(`/community/posts/${postId}/like`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: communityKeys.post(postId) })
    },
  })

  if (!post) return null

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <header className="flex shrink-0 items-center border-b border-gray-100 bg-white px-4 py-3">
        <button
          onClick={() => router.back()}
          className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <ChevronLeft className="size-5 text-gray-700" />
        </button>
        <h1 className="flex-1 text-center text-base font-bold text-gray-900">게시글</h1>
        <div className="size-8" />
      </header>

      <main className="scrollbar-hide flex-1 overflow-y-auto bg-white">
        <div className="px-4 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-200">
              <User className="size-5 text-gray-500" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{post.authorNickname}</p>
              <p className="text-xs text-gray-400">{formatRelativeTime(post.createdAt)}</p>
            </div>
          </div>

          {post.title && (
            <h2 className="mt-4 text-base font-bold text-slate-900">{post.title}</h2>
          )}
          <p className={cn('text-sm leading-relaxed text-slate-700', post.title ? 'mt-2' : 'mt-4')}>
            {post.content}
          </p>

          <div className="mt-4 flex items-center gap-1">
            <button onClick={() => toggleLike.mutate()} className="flex items-center gap-1">
              <Heart
                className={cn('size-4 transition-colors', post.isLiked ? 'fill-rose-500 text-rose-500' : 'text-gray-400')}
              />
              <span className="text-xs text-gray-400">{post.likeCount}</span>
            </button>
          </div>
        </div>

        <Suspense fallback={<div className="px-4 py-3 text-center text-xs text-gray-400">댓글 로딩 중...</div>}>
          <ReplySection postId={postId} />
        </Suspense>
      </main>
    </div>
  )
}
