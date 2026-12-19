import { useQuery } from '@tanstack/react-query'
import { api } from './endpoints'

export const useRanking = (p: Parameters<typeof api.ranking>[0]) =>
  useQuery({ queryKey: ['ranking', p], queryFn: () => api.ranking(p) })
export const useRecommend = (p: Parameters<typeof api.recommend>[0]) =>
  useQuery({ queryKey: ['recommend', p], queryFn: () => api.recommend(p) })
export const useJudge = (p: Parameters<typeof api.judge>[0] | null) =>
  useQuery({ queryKey: ['judge', p], queryFn: () => api.judge(p!), enabled: !!p })
export const usePlaces = () =>
  useQuery({ queryKey: ['places'], queryFn: () => api.places({ limit: 121 }), staleTime: 5 * 60_000 })
