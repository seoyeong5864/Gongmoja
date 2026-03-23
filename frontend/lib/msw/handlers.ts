import { http, HttpResponse } from 'msw'
import { mockWeeklySchedules, mockMonthlySchedules, mockPortfolio } from '@/lib/mocks/home'

const wrapResponse = <T>(result: T) => ({
  isSuccess: true,
  code: '200',
  message: 'OK',
  result,
})

export const handlers = [
  http.get('/api/ipo/weekly', () => {
    return HttpResponse.json(wrapResponse(mockWeeklySchedules))
  }),

  http.get('/api/ipo/schedule/monthly', () => {
    return HttpResponse.json(wrapResponse(mockMonthlySchedules))
  }),

  http.get('/api/portfolio/report', () => {
    return HttpResponse.json(mockPortfolio)
  }),
]
