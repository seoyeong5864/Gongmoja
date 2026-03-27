import { apiClient } from '@/lib/api-client'
import type { NewsItem } from '@/types/news'
import type { SpringApiResponse } from '@/types/api'

export async function getNews(): Promise<NewsItem[]> {
  const res = await apiClient.get<SpringApiResponse<NewsItem[]>>('/news')
  return res.result
}
