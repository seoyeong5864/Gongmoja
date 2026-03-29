export interface PostListItem {
  postId: number
  companyName: string
  title: string
  content: string | null
  authorNickname: string
  authorBadgeName: string | null
  likeCount: number
  commentCount: number
  createdAt: string
  isLiked: boolean
}

export interface PostDetail {
  postId: number
  companyName: string
  title: string
  content: string
  authorNickname: string
  authorProfile: string | null
  authorBadgeName: string | null
  likeCount: number
  commentCount: number
  createdAt: string
  isLiked: boolean
}

export interface ReplyItem {
  replyId: number
  authorNickname: string
  authorProfile: string | null
  authorBadgeName: string | null
  content: string
  likeCount: number
  createdAt: string
  isLiked: boolean
}
