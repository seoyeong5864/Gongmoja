import { http, HttpResponse } from 'msw'
import { mockWeeklySchedules, mockMonthlySchedules } from '@/lib/mocks/home'

const wrapResponse = <T>(result: T) => ({
  isSuccess: true,
  code: '200',
  message: 'OK',
  result,
})

export const handlers = [
  http.get('*/ipo/schedule/weekly', () => {
    return HttpResponse.json(wrapResponse(mockWeeklySchedules))
  }),

  http.get('*/ipo/schedule/monthly', () => {
    return HttpResponse.json(wrapResponse(mockMonthlySchedules))
  }),
]
