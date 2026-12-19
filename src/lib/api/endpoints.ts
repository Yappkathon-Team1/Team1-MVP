import { invoke, rpc } from './client'
import type { CourseRequest, CourseResponse, JudgeResponse, NearbyPlace, RankingResponse, RecommendResponse, SearchResult } from './types'
import { DEFAULT_K } from '@/lib/constants'

/** API 계약 (이슈 #1). 인자 이름은 Postgres 함수 인자와 같다 */
export const api = {
  searchPlaces: (q: string) =>
    rpc<SearchResult>('search_places', { p_q: q }, () => import('@/mocks/search.json')),
  nearby: (p: { lat?: number | null; lng?: number | null; date: string; hour: number; limit?: number }) =>
    rpc<NearbyPlace[]>('nearby_places', { p_lat: p.lat ?? null, p_lng: p.lng ?? null, p_date: p.date, p_hour: p.hour, p_limit: p.limit ?? 3 }, () => import('@/mocks/nearby.json')),
  ranking: (p: { chip: string; date: string; hour: number; sex?: string; age?: string }) =>
    rpc<RankingResponse>('get_ranking', { p_chip: p.chip, p_date: p.date, p_hour: p.hour, p_sex: p.sex ?? 'N', p_age: p.age ?? '20' },
      () => import(p.chip === 'kyobo' ? '@/mocks/ranking_kyobo.json' : '@/mocks/ranking.json')),
  recommend: (p: { date: string; hour: number; age?: string; purpose?: string | null }) =>
    rpc<RecommendResponse>('get_recommend', { p_date: p.date, p_hour: p.hour, p_age: p.age ?? '20', p_purpose: p.purpose ?? null }, () => import('@/mocks/recommend.json')),
  judge: (p: { place: string; date: string; hour: number; k?: number; age?: string; sex?: string }) =>
    rpc<JudgeResponse>('get_judge', { p_place: p.place, p_date: p.date, p_hour: p.hour, p_k: p.k ?? DEFAULT_K, p_age: p.age ?? '20', p_sex: p.sex ?? 'N' }, () => import('@/mocks/judge.json')),
  course: (req: CourseRequest) => invoke<CourseResponse>('course', req, () => import('@/mocks/course.json')),
}
