import { apiGet } from './client'
import type { CourseRequest, CourseResponse, JudgeResponse, RankingResponse, RecommendResponse } from './types'

export const api = {
  ranking: (p: { chip: string; date: string; hour: number; sex?: string; limit?: number }) =>
    apiGet<RankingResponse>('/ranking', { limit: 10, ...p }, () => import(p.chip === 'kyobo' ? '@/mocks/ranking_kyobo.json' : '@/mocks/ranking.json')),
  recommend: (p: { date: string; hour: number; age?: string; interest?: string[] }) =>
    apiGet<RecommendResponse>('/recommend', p, () => import('@/mocks/recommend.json')),
  judge: (p: { q: string; date: string; hour: number; purpose?: string; tolerance?: string; age?: string; sex?: string }) =>
    apiGet<JudgeResponse>('/judge', p, () => import('@/mocks/judge.json')),
  /** 장소 1곳 실시간 값. 121곳 밖이면 404 + detail 메시지 */
  analyze: (q: string) => apiGet<Record<string, unknown>>('/analyze', { q }, () => import('@/mocks/analyze.json')),
  places: (p: { gu?: string; concept?: string; limit?: number } = {}) =>
    apiGet<{ count: number; places: Record<string, unknown>[] }>('/places', p, () => import('@/mocks/places.json')),
  restaurants: (p: { q?: string; gu?: string; limit?: number }) => apiGet<Record<string, unknown>>('/restaurants', p, () => import('@/mocks/restaurants.json')),
  /** TODO(서버): AI 코스 엔드포인트 미구현. 계약은 types.ts CourseRequest/Response */
  course: (p: CourseRequest) => apiGet<CourseResponse>('/course/ai', p as never),
}
