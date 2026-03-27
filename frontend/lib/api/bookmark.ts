import { apiBrowser } from '@/lib/api-client-browser'
import type { SpringApiResponse } from '@/types/api'
import type { IpoItem } from '@/types/ipo'

export async function getBookmarks(): Promise<IpoItem[]> {
  const res = await apiBrowser.get<SpringApiResponse<IpoItem[]>>('/bookmarks')
  return res.result
}

export async function toggleBookmark(ipoId: number): Promise<boolean> {
  const res = await apiBrowser.post<SpringApiResponse<{ bookmarked: boolean }>>(
    `/bookmarks/${ipoId}`,
    {},
  )
  return res.result.bookmarked
}
