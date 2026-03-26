export interface PostListItem {
  postId: number
  companyName: string
  title: string
  content: string | null
  authorNickname: string
  likeCount: number
  commentCount: number
  createdAt: string
}

export interface ReplyItem {
  replyId: number
  authorNickname: string
  authorProfile: string | null
  content: string
  likeCount: number
  createdAt: string
  isLiked: boolean
}
