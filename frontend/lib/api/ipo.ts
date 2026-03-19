import { apiClient } from '@/lib/api-client'
import type { IpoSchedule } from '@/types/ipo'

export async function getWeeklyIpo(): Promise<IpoSchedule[]> {
  return apiClient.get<IpoSchedule[]>('/api/ipo/weekly')
}
