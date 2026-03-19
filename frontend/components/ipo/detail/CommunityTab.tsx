'use client'

import { useEffect, useRef, useState } from 'react'
import { User, Heart, MessageCircle, MoreHorizontal, CornerDownRight, Pencil, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Comment {
  id: number
  username: string
  avatar: string
  avatarBg: string
  time: string
  content: string
  likes: number
  isAuthor?: boolean
}

interface Post {
  id: number
  username: string
  avatar: { emoji?: string; bg: string; textColor?: string; isIcon?: boolean }
  badge: string | null
  time: string
  title?: string
  content: string
  likes: number
  comments: Comment[]
}

const MOCK_POSTS: Post[] = [
  {
    id: 1,
    username: '엘리트알파카144',
    avatar: { isIcon: true, bg: 'bg-gray-200', textColor: 'text-gray-500' },
    badge: null,
    time: '6분 전',
    content: '나는 손절할란다 ...\n더이상 스트레스 받기 싫다',
    likes: 2,
    comments: [
      { id: 1, username: 'B612에서온어린왕자', avatar: '🌅', avatarBg: 'bg-orange-400', time: '1분', content: 'ㅋㅋㅋ', likes: 0 },
    ],
  },
  {
    id: 2,
    username: '엄성전자하장님',
    avatar: { emoji: '🧑‍💼', bg: 'bg-slate-600' },
    badge: '5회 수익실현',
    time: '4분 전',
    title: '저는 분명히 말씀 드렸습니다.',
    content: '느의 말저 듣던 식듣던 본인의 판드 이화디\n타이밍은 잘 잡아야 합니다.',
    likes: 4,
    comments: [],
  },
  {
    id: 3,
    username: '참참핑',
    avatar: { emoji: '😎', bg: 'bg-yellow-400' },
    badge: '1억대 자산가',
    time: '7분 전',
    content: '이건 일시적 조정이 아니라 관세 및 타격입어서 그런거 즉.... 어디까지 빠질지 모름..',
    likes: 3,
    comments: [],
  },
  {
    id: 4,
    username: '부드러운사슴171',
    avatar: { emoji: '🔥', bg: 'bg-orange-100' },
    badge: '1억대 자산가',
    time: '3분 전',
    content: '기관들. 진짜나쁘네 ㅋㅋ개미사냥준비하네',
    likes: 2,
    comments: [],
  },
]

function renderContent(content: string) {
  const parts = content.split(/(@\S+)/g)
  return parts.map((part, i) =>
    part.startsWith('@')
      ? <span key={i} className="font-medium text-blue-500">{part}</span>
      : <span key={i}>{part}</span>
  )
}

interface CommunityTabProps {
  isLoggedIn: boolean
  stockName?: string
  showComposer?: boolean
  onComposerChange?: (open: boolean) => void
}

export function CommunityTab({ isLoggedIn: _isLoggedIn, stockName = '공모주', showComposer = false, onComposerChange }: CommunityTabProps) {
  const [likedPosts, setLikedPosts] = useState<Set<number>>(new Set())
  const [likedComments, setLikedComments] = useState<Set<number>>(new Set())
  const [expandedPost, setExpandedPost] = useState<number | null>(null)
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({})
  const [postComments, setPostComments] = useState<Record<number, Comment[]>>(
    Object.fromEntries(MOCK_POSTS.map((p) => [p.id, p.comments])),
  )
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editContent, setEditContent] = useState('')
  const [composerTitle, setComposerTitle] = useState('')
  const [composerContent, setComposerContent] = useState('')
  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({})

  // 메뉴 외부 클릭 시 닫기
  useEffect(() => {
    if (openMenuId === null) return
    const handler = () => setOpenMenuId(null)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [openMenuId])

  const toggleCommentLike = (id: number) => {
    setLikedComments((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleLike = (id: number) => {
    setLikedPosts((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const toggleComment = (id: number) => {
    setExpandedPost((prev) => (prev === id ? null : id))
  }

  const handleReply = (postId: number, username: string) => {
    setExpandedPost(postId)
    setCommentInputs((prev) => ({ ...prev, [postId]: `@${username} ` }))
    setTimeout(() => {
      const input = inputRefs.current[postId]
      if (input) {
        input.focus()
        input.setSelectionRange(input.value.length, input.value.length)
      }
    }, 50)
  }

  const submitComment = (postId: number) => {
    const text = commentInputs[postId]?.trim()
    if (!text) return
    const newComment: Comment = {
      id: Date.now(),
      username: '주링인당',
      avatar: '👽',
      avatarBg: 'bg-green-300',
      time: '방금',
      content: text,
      likes: 0,
      isAuthor: true,
    }
    setPostComments((prev) => ({
      ...prev,
      [postId]: [...(prev[postId] ?? []), newComment],
    }))
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }))
  }

  const handleDeleteConfirm = () => {
    if (deletingId === null) return
    setPostComments((prev) => {
      const next = { ...prev }
      for (const key in next) {
        next[key] = next[key].filter((c) => c.id !== deletingId)
      }
      return next
    })
    setDeletingId(null)
  }

  const handleEditSave = () => {
    if (editingId === null || !editContent.trim()) return
    setPostComments((prev) => {
      const next = { ...prev }
      for (const key in next) {
        next[key] = next[key].map((c) =>
          c.id === editingId ? { ...c, content: editContent.trim() } : c,
        )
      }
      return next
    })
    setEditingId(null)
    setEditContent('')
  }

  const closeComposer = () => {
    onComposerChange?.(false)
    setComposerTitle('')
    setComposerContent('')
  }

  const submitPost = () => {
    if (!composerContent.trim()) return
    closeComposer()
  }

  return (
    <div className="flex flex-col">
      {/* 글쓰기 입력 영역 */}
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

      {/* 게시물 목록 */}
      <div className="bg-white">
        {MOCK_POSTS.map((post, i) => {
          const comments = postComments[post.id] ?? []
          const isExpanded = expandedPost === post.id
          const inputValue = commentInputs[post.id] ?? ''
          const isReplyMode = inputValue.startsWith('@')

          return (
            <div key={post.id}>
              {i > 0 && <div className="mx-4 h-px bg-gray-100" />}
              <div className="px-4 py-4">
                {/* 게시물 헤더 */}
                <div className="flex items-center gap-2.5">
                  <div className={cn('flex size-9 shrink-0 items-center justify-center rounded-full text-base', post.avatar.bg)}>
                    {post.avatar.isIcon
                      ? <User className={cn('size-4', post.avatar.textColor ?? 'text-gray-500')} />
                      : <span>{post.avatar.emoji}</span>
                    }
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-slate-800">{post.username}</span>
                    {post.badge && (
                      <span className="rounded px-1.5 py-0.5 text-xs font-medium text-amber-800" style={{ backgroundColor: '#FEF08A' }}>
                        {post.badge}
                      </span>
                    )}
                    <span className="text-xs text-gray-400">{post.time}</span>
                  </div>
                </div>

                {/* 게시물 내용 */}
                <div className="mt-2.5 pl-11.5">
                  {post.title && <p className="text-sm font-bold text-slate-900">{post.title}</p>}
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{post.content}</p>
                </div>

                {/* 액션 버튼 */}
                <div className="mt-2.5 flex items-center gap-4 pl-11.5">
                  <button onClick={() => toggleLike(post.id)} className="flex items-center gap-1">
                    <Heart className={cn('size-4 transition-colors', likedPosts.has(post.id) ? 'fill-rose-500 text-rose-500' : 'text-gray-400')} />
                    <span className="text-xs text-gray-400">{likedPosts.has(post.id) ? post.likes + 1 : post.likes}</span>
                  </button>
                  <button onClick={() => toggleComment(post.id)} className="flex items-center gap-1">
                    <MessageCircle className={cn('size-4 transition-colors', isExpanded ? 'text-blue-500' : 'text-gray-400')} />
                    {comments.length > 0 && (
                      <span className={cn('text-xs', isExpanded ? 'text-blue-500' : 'text-gray-400')}>
                        {comments.length}
                      </span>
                    )}
                  </button>
                </div>

                {/* 댓글 섹션 */}
                {isExpanded && (
                  <div className="mt-3 border-t border-gray-100 pt-3">
                    {/* 댓글 입력 */}
                    <div className="flex items-center gap-2">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-300 text-sm">👽</div>
                      <div className="flex flex-1 items-center gap-2 rounded-xl bg-gray-100 px-3 py-2">
                        <input
                          ref={(el) => { inputRefs.current[post.id] = el }}
                          type="text"
                          value={inputValue}
                          onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && submitComment(post.id)}
                          placeholder="댓글로 의견을 남겨보세요"
                          className={cn(
                            'flex-1 bg-transparent text-xs outline-none placeholder:text-gray-400',
                            isReplyMode ? 'text-blue-500' : 'text-gray-700',
                          )}
                        />
                      </div>
                      <button
                        onClick={() => submitComment(post.id)}
                        className="rounded-xl bg-blue-500 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                      >
                        남기기
                      </button>
                    </div>

                    {/* 댓글 목록 */}
                    {comments.length > 0 && (
                      <div className="mt-2 flex flex-col gap-3">
                        {comments.map((comment) => (
                          <div key={comment.id} className="flex gap-2.5">
                            <div className={cn('flex size-8 shrink-0 items-center justify-center rounded-full text-sm', comment.avatarBg)}>
                              {comment.avatar}
                            </div>
                            <div className="flex-1">
                              {/* 댓글 헤더 */}
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-semibold text-slate-800">{comment.username}</span>
                                  {comment.isAuthor && (
                                    <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">작성자</span>
                                  )}
                                  <span className="text-xs text-gray-400">{comment.time}</span>
                                </div>

                                {/* ... 메뉴 (내 댓글만) */}
                                {comment.isAuthor && (
                                  <div className="relative">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setOpenMenuId((prev) => (prev === comment.id ? null : comment.id))
                                      }}
                                    >
                                      <MoreHorizontal className="size-4 text-gray-400" />
                                    </button>

                                    {openMenuId === comment.id && (
                                      <div
                                        className="absolute right-0 top-5 z-20 min-w-[100px] rounded-xl bg-white py-1 shadow-lg ring-1 ring-gray-100"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <button
                                          onClick={() => {
                                            setEditingId(comment.id)
                                            setEditContent(comment.content)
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
                                            setDeletingId(comment.id)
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
                                )}

                                {/* 내 댓글 아닌 경우 */}
                                {!comment.isAuthor && (
                                  <MoreHorizontal className="size-4 text-gray-400" />
                                )}
                              </div>

                              {/* 댓글 내용 or 수정 모드 */}
                              {editingId === comment.id ? (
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
                                      className="rounded-lg bg-blue-500 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-600"
                                    >
                                      저장
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="mt-0.5 text-xs text-slate-700">{renderContent(comment.content)}</p>
                              )}

                              {/* 좋아요 / 답글 */}
                              <div className="mt-1.5 flex items-center gap-3">
                                <button onClick={() => toggleCommentLike(comment.id)} className="flex items-center gap-0.5">
                                  <Heart className={cn('size-3 transition-colors', likedComments.has(comment.id) ? 'fill-rose-500 text-rose-500' : 'text-gray-400')} />
                                  {(comment.likes + (likedComments.has(comment.id) ? 1 : 0)) > 0 && (
                                    <span className={cn('text-xs', likedComments.has(comment.id) ? 'text-rose-500' : 'text-gray-400')}>
                                      {comment.likes + (likedComments.has(comment.id) ? 1 : 0)}
                                    </span>
                                  )}
                                </button>
                                <button
                                  onClick={() => handleReply(post.id, comment.username)}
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
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* 글쓰기 모달 */}
      {showComposer && (
        <div className="fixed inset-0 z-50 flex justify-center">
          <div className="flex h-full w-full max-w-[430px] flex-col bg-white">
            {/* 헤더 */}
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

            {/* 본문 */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-green-300 text-base">
                  👽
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
                    <p className="mt-1.5 text-xs text-gray-500">
                      자세한 내용은{' '}
                      <span className="cursor-pointer text-blue-500 underline">커뮤니티 이용규칙</span>
                      을 참고해주세요.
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

            {/* 하단 툴바 */}
            <div className="shrink-0 border-t border-gray-100 px-4 pb-6 pt-3">
              <div className="mb-3 flex items-center justify-end">
                <span className="text-sm text-gray-400">{2000 - composerContent.length}</span>
              </div>
              <div className="flex items-center justify-end">
                <button
                  onClick={submitPost}
                  disabled={!composerContent.trim()}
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

      {/* 삭제 확인 모달 */}
      {deletingId !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 pb-8 px-6">
          <div className="w-full max-w-[390px] rounded-2xl bg-white p-6">
            <h3 className="text-base font-bold text-slate-900">이 글을 삭제할까요?</h3>
            <p className="mt-1 text-sm text-gray-500">삭제한 글은 다시 되살릴 수 없어요.</p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-200"
              >
                닫기
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 rounded-xl bg-rose-400 py-3 text-sm font-semibold text-white hover:bg-rose-500"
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
