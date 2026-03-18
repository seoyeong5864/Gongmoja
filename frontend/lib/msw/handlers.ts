import { http, HttpResponse } from 'msw'
import { mockSchedules, mockPortfolio } from '@/lib/mocks/home'

export const handlers = [
  http.get('/api/ipo/weekly', () => {
    return HttpResponse.json(mockSchedules)
  }),

  http.get('/api/portfolio/report', () => {
    return HttpResponse.json(mockPortfolio)
  }),
]
