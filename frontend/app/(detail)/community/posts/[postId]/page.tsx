import { cookies } from 'next/headers'
import { PostDetailView } from '@/components/community/PostDetailView'

interface Props {
  params: Promise<{ postId: string }>
}

export default async function PostDetailPage({ params }: Props) {
  const { postId } = await params
  const cookieStore = await cookies()
  const isLoggedIn = !!cookieStore.get('SESSION_TOKEN')?.value

  return <PostDetailView postId={Number(postId)} isLoggedIn={isLoggedIn} />
}
