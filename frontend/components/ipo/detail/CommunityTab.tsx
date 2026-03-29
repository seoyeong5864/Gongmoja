'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Heart, MessageCircle, MoreHorizontal, CornerDownRight, Pencil, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/utils/format'
import { getBadgeColorByName } from '@/lib/utils/badge-color'
import {
  usePosts,
  useCreatePost,
  useUpdatePost,
  useDeletePost,
  useTogglePostLike,
  useReplies,
  useCreateReply,
  useUpdateReply,
  useDeleteReply,
  useToggleReplyLike,
} from '@/hooks/queries/useCommunityQueries'
import { useMemberName } from '@/hooks/queries/useMemberQueries'

function renderContent(content: string) {
  const parts = content.split(/(@\S+)/g)
  return parts.map((part, i) =>
    part.startsWith('@')
      ? <span key={i} className="font-medium text-blue-500">{part}</span>
      : <span key={i}>{part}</span>
  )
}

interface ReplySectionProps {
  postId: number
  currentUserNickname?: string
}

function ReplySectionLoader({ postId, currentUserNickname }: ReplySectionProps) {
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
    const handler = () => setOpenMenuId(null)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [openMenuId])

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
    createReply.mutate({ postId, content: text }, {
      onSuccess: () => setInputValue(''),
    })
  }

  const handleEditSave = () => {
    if (editingId === null || !editContent.trim()) return
    updateReply.mutate({ replyId: editingId, content: editContent.trim() }, {
      onSuccess: () => {
        setEditingId(null)
        setEditContent('')
      },
    })
  }

  const handleDeleteConfirm = () => {
    if (deletingId === null) return
    deleteReply.mutate(deletingId, {
      onSuccess: () => setDeletingId(null),
    })
  }

  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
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
          className="rounded-xl bg-blue-500 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
        >
          남기기
        </button>
      </div>

      {replies.length > 0 && (
        <div className="mt-2 flex flex-col gap-3">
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
                            if (e.key === 'Escape') { setEditingId(null); setEditContent('') }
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
            )
          })}
        </div>
      )}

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


interface CommunityTabProps {
  companyId: number
  isLoggedIn: boolean
  stockName?: string
  showComposer?: boolean
  onComposerChange?: (open: boolean) => void
  currentUserNickname?: string
}

export function CommunityTab({
  companyId,
  isLoggedIn,
  stockName = '공모주',
  showComposer = false,
  onComposerChange,
  currentUserNickname,
}: CommunityTabProps) {
  const [expandedPost, setExpandedPost] = useState<number | null>(null)
  const [composerTitle, setComposerTitle] = useState('')
  const [composerContent, setComposerContent] = useState('')
  const [loginToastVisible, setLoginToastVisible] = useState(false)
  const [openPostMenuId, setOpenPostMenuId] = useState<number | null>(null)
  const [deletingPostId, setDeletingPostId] = useState<number | null>(null)
  const [editingPost, setEditingPost] = useState<{ postId: number; title: string; content: string } | null>(null)

  const router = useRouter()

  const { data: posts } = usePosts(companyId)
  const { data: memberName } = useMemberName(isLoggedIn)
  const createPost = useCreatePost(companyId)
  const updatePost = useUpdatePost(companyId)
  const deletePost = useDeletePost(companyId)
  const togglePostLike = useTogglePostLike(companyId)
  const resolvedCurrentUserNickname = currentUserNickname ?? memberName

  useEffect(() => {
    if (openPostMenuId === null) return
    const handler = () => setOpenPostMenuId(null)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [openPostMenuId])

  const showLoginToast = () => {
    setLoginToastVisible(true)
    setTimeout(() => setLoginToastVisible(false), 2000)
  }

  const handlePostClick = (postId: number) => {
    if (!isLoggedIn) {
      showLoginToast()
      return
    }
    router.push(`/community/posts/${postId}`)
  }

  const toggleComment = (postId: number) => {
    if (!isLoggedIn) {
      showLoginToast()
      return
    }
    setExpandedPost((prev) => (prev === postId ? null : postId))
  }

  const closeComposer = () => {
    onComposerChange?.(false)
    setComposerTitle('')
    setComposerContent('')
  }

  const submitPost = () => {
    if (!composerContent.trim()) return
    createPost.mutate(
      { companyId, title: composerTitle, content: composerContent },
      { onSuccess: closeComposer },
    )
  }

  const submitEditPost = () => {
    if (!editingPost || !editingPost.content.trim()) return
    updatePost.mutate(
      { postId: editingPost.postId, title: editingPost.title, content: editingPost.content },
      { onSuccess: () => setEditingPost(null) },
    )
  }

  const handleDeletePostConfirm = () => {
    if (deletingPostId === null) return
    deletePost.mutate(deletingPostId, {
      onSuccess: () => setDeletingPostId(null),
    })
  }

  return (
    <div className="flex flex-col">
      {isLoggedIn && (
        <div className="bg-white px-4 py-3">
          <button
            onClick={() => onComposerChange?.(true)}
            className="flex w-full items-center gap-3 rounded-xl bg-gray-100 px-3 py-2.5 text-left"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gray-300">
              <User className="size-4 text-gray-500" />
            </div>
            <span className="flex-1 text-sm text-gray-400">지금 무슨 생각을 하고 있나요?</span>
          </button>
        </div>
      )}

      <div className="bg-white">
        {posts.length === 0 && (
          <div className="py-8 text-center text-sm text-gray-400">아직 작성된 글이 없어요.</div>
        )}
        {posts.map((post, i) => {
          const isExpanded = expandedPost === post.postId
          const isPostAuthor = resolvedCurrentUserNickname != null && post.authorNickname === resolvedCurrentUserNickname

          return (
            <div key={post.postId}>
              {i > 0 && <div className="mx-4 h-px bg-gray-100" />}
              <div className="px-4 py-4">
                <div className="flex items-start justify-between">
                  <div onClick={() => handlePostClick(post.postId)} className="flex flex-1 cursor-pointer items-center gap-2.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-200">
                      <User className="size-4 text-gray-500" />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-slate-800">{post.authorNickname}</span>
                      {post.authorBadgeName && (() => {
                        const c = getBadgeColorByName(post.authorBadgeName)
                        return (
                          <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', c.bg, c.text)}>
                            {post.authorBadgeName}
                          </span>
                        )
                      })()}
                      <span className="text-xs text-gray-400">{formatRelativeTime(post.createdAt)}</span>
                    </div>
                  </div>

                  {isPostAuthor && (
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setOpenPostMenuId((prev) => (prev === post.postId ? null : post.postId))
                        }}
                        className="flex size-8 items-center justify-center"
                      >
                        <MoreHorizontal className="size-4 text-gray-400" />
                      </button>
                      {openPostMenuId === post.postId && (
                        <div
                          className="absolute right-0 top-8 z-20 min-w-25 rounded-xl bg-white py-1 shadow-lg ring-1 ring-gray-100"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => {
                              setEditingPost({ postId: post.postId, title: post.title ?? '', content: post.content ?? '' })
                              setOpenPostMenuId(null)
                            }}
                            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                          >
                            <Pencil className="size-4 text-gray-400" />
                            수정
                          </button>
                          <div className="mx-3 h-px bg-gray-100" />
                          <button
                            onClick={() => {
                              setDeletingPostId(post.postId)
                              setOpenPostMenuId(null)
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

                <div onClick={() => handlePostClick(post.postId)} className="block cursor-pointer">
                  <div className="mt-2.5 pl-11.5">
                    {post.title && <p className="text-sm font-bold text-slate-900">{post.title}</p>}
                    {post.content && <p className="mt-0.5 line-clamp-1 text-sm text-slate-600">{post.content}</p>}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-4 pl-11.5">
                  <button
                    onClick={() => {
                      if (!isLoggedIn) { showLoginToast(); return }
                      togglePostLike.mutate(post.postId)
                    }}
                    className="flex items-center gap-1"
                  >
                    <Heart className={cn('size-4 transition-colors', post.isLiked ? 'fill-rose-500 text-rose-500' : 'text-gray-400')} />
                    <span className={cn('text-xs', post.isLiked ? 'text-rose-500' : 'text-gray-400')}>{post.likeCount}</span>
                  </button>
                  <button onClick={() => toggleComment(post.postId)} className="flex items-center gap-1">
                    <MessageCircle
                      className={cn('size-4 transition-colors', isExpanded ? 'text-blue-500' : 'text-gray-400')}
                    />
                    {post.commentCount > 0 && (
                      <span className={cn('text-xs', isExpanded ? 'text-blue-500' : 'text-gray-400')}>
                        {post.commentCount}
                      </span>
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <Suspense fallback={<div className="mt-2 text-center text-xs text-gray-400">로딩 중...</div>}>
                    <ReplySectionLoader
                      postId={post.postId}
                      currentUserNickname={resolvedCurrentUserNickname}
                    />
                  </Suspense>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* 게시글 작성 composer */}
      {showComposer && (
        <div className="fixed inset-0 z-50 flex justify-center">
          <div className="flex h-full w-full max-w-107.5 flex-col bg-white">
            <div className="flex shrink-0 items-center border-b border-gray-100 px-4 py-3">
              <div className="flex-1">
                <span className="text-sm font-semibold text-slate-800">{stockName}</span>
                <span className="mx-1 text-sm text-gray-400">›</span>
                <span className="text-sm text-gray-500">에 글 남기기</span>
              </div>
              <button
                onClick={closeComposer}
                className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
              >
                <X className="size-5 text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-200">
                  <User className="size-4 text-gray-500" />
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    value={composerTitle}
                    onChange={(e) => setComposerTitle(e.target.value)}
                    placeholder="(선택) 제목을 입력해주세요"
                    className="w-full text-sm font-semibold text-slate-800 outline-none placeholder:font-normal placeholder:text-gray-400"
                  />
                  <div className="mt-3 rounded-xl bg-gray-50 p-3">
                    <p className="text-xs leading-relaxed text-gray-500">
                      광고, 비난, 도배성 글을 남기면 영구적으로 활동이 제한될 수 있어요.
                      건강한 커뮤니티 문화를 함께 만들어가요.
                    </p>
                  </div>
                  <textarea
                    value={composerContent}
                    onChange={(e) => setComposerContent(e.target.value)}
                    placeholder="내용을 입력해주세요"
                    rows={10}
                    maxLength={2000}
                    className="mt-3 w-full resize-none text-sm leading-relaxed text-slate-700 outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>
            </div>

            <div className="shrink-0 border-t border-gray-100 px-4 pb-6 pt-3">
              <div className="mb-3 flex items-center justify-end">
                <span className="text-sm text-gray-400">{2000 - composerContent.length}</span>
              </div>
              <div className="flex items-center justify-end">
                <button
                  onClick={submitPost}
                  disabled={!composerContent.trim() || createPost.isPending}
                  className={cn(
                    'rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors',
                    composerContent.trim()
                      ? 'bg-blue-500 text-white hover:bg-blue-600'
                      : 'bg-gray-200 text-gray-400',
                  )}
                >
                  남기기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 게시글 수정 composer */}
      {editingPost !== null && (
        <div className="fixed inset-0 z-50 flex justify-center">
          <div className="flex h-full w-full max-w-107.5 flex-col bg-white">
            <div className="flex shrink-0 items-center border-b border-gray-100 px-4 py-3">
              <div className="flex-1">
                <span className="text-sm font-semibold text-slate-800">게시글 수정</span>
              </div>
              <button
                onClick={() => setEditingPost(null)}
                className="flex size-8 items-center justify-center rounded-full hover:bg-gray-100"
              >
                <X className="size-5 text-gray-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-200">
                  <User className="size-4 text-gray-500" />
                </div>
                <div className="flex-1">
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
              </div>
            </div>

            <div className="shrink-0 border-t border-gray-100 px-4 pb-6 pt-3">
              <div className="mb-3 flex items-center justify-end">
                <span className="text-sm text-gray-400">{2000 - editingPost.content.length}</span>
              </div>
              <div className="flex items-center justify-end">
                <button
                  onClick={submitEditPost}
                  disabled={!editingPost.content.trim() || updatePost.isPending}
                  className={cn(
                    'rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors',
                    editingPost.content.trim()
                      ? 'bg-blue-500 text-white hover:bg-blue-600'
                      : 'bg-gray-200 text-gray-400',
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
      {deletingPostId !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-6 pb-8">
          <div className="w-full max-w-97.5 rounded-2xl bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">이 게시글을 삭제할까요?</h3>
            <p className="mt-1 text-sm text-gray-500">삭제한 게시글은 다시 되살릴 수 없어요.</p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setDeletingPostId(null)}
                className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-200"
              >
                닫기
              </button>
              <button
                onClick={handleDeletePostConfirm}
                disabled={deletePost.isPending}
                className="flex-1 rounded-xl bg-rose-400 py-3 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                삭제하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 로그인 필요 토스트 */}
      {loginToastVisible && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-gray-800/90 px-4 py-2.5 text-sm text-white shadow-lg">
          로그인 후 사용가능합니다
        </div>
      )}
    </div>
  )
}
