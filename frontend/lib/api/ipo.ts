import { apiClient } from '@/lib/api-client'
import type { IpoItem, IpoScheduleResult } from '@/types/ipo'
import type { SpringApiResponse } from '@/types/api'

export async function getWeeklyIpo(): Promise<{ items: IpoItem[]; today: string }> {
  const res = await apiClient.get<SpringApiResponse<IpoScheduleResult>>('ipo/schedule/weekly')
  const { today, ipoDatas } = res.result
  return {
    items: ipoDatas.map((item) => ({ ...item, currentDate: today })) as IpoItem[],
    today: today.slice(0, 10),
  }
}

export async function getMonthlyIpo(
  year: number,
  month: number
): Promise<{ items: IpoItem[]; today: string }> {
  const res = await apiClient.get<SpringApiResponse<IpoScheduleResult>>(
    `/api/ipo/schedule/monthly?year=${year}&month=${month}`
  )
  const { today, ipoDatas } = res.result
  return {
    items: ipoDatas.map((item) => ({ ...item, currentDate: today })) as IpoItem[],
    today: today.slice(0, 10),
  }
}
