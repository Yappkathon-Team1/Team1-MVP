import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from './endpoints'

type P<F extends (...a: never[]) => unknown> = Parameters<F>[0]

export const useRanking = (p: P<typeof api.ranking>) =>
  useQuery({ queryKey: ['ranking', p], queryFn: () => api.ranking(p) })
export const useRecommend = (p: P<typeof api.recommend>) =>
  useQuery({ queryKey: ['recommend', p], queryFn: () => api.recommend(p) })
export const useJudge = (p: P<typeof api.judge> | null) =>
  useQuery({ queryKey: ['judge', p], queryFn: () => api.judge(p!), enabled: !!p })
/** 자동완성: 빈 문자열이면 호출하지 않음 */
export const useSearchPlaces = (q: string) =>
  useQuery({ queryKey: ['search', q], queryFn: () => api.searchPlaces(q), enabled: q.trim().length > 0, staleTime: 5 * 60_000 })
export const useNearby = (p: P<typeof api.nearby> | null) =>
  useQuery({ queryKey: ['nearby', p], queryFn: () => api.nearby(p!), enabled: !!p })
/** 코스는 호출마다 AI를 부르므로 캐시하지 않는 mutation (8.6) */
export const useCourse = () => useMutation({ mutationFn: api.course })
