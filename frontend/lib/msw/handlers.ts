import { http, HttpResponse } from 'msw'
import {
  mockWeeklySchedules,
  mockMonthlySchedules,
  mockPortfolio,
  mockOwnedIpos,
  mockRealizedIpos,
  mockMonthlyHistory,
} from '@/lib/mocks/home'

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

  http.get('*/portfolio/report', () => {
    return HttpResponse.json(mockPortfolio)
  }),

  http.get('*/portfolio/summery', () => {
    return HttpResponse.json(wrapResponse(mockPortfolio))
  }),

  http.get('*/portfolio/owned', () => {
    return HttpResponse.json(wrapResponse(mockOwnedIpos))
  }),

  http.get('*/portfolio/realized', () => {
    return HttpResponse.json(wrapResponse(mockRealizedIpos))
  }),

  http.get('*/portfolio/hostory', () => {
    return HttpResponse.json(wrapResponse(mockMonthlyHistory))
  }),
]
