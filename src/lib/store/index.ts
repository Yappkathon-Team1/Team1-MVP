import { createStore } from './createStore'
import { DEFAULT_DATE, DEFAULT_HOUR, type Purpose, type Tolerance } from '@/lib/constants'

/** 온보딩 (5.1): 나이대 · 성별 · 외로우신가요 */
export const profileStore = createStore('nc:profile', {
  onboarded: false, age: '' as string, sex: '' as string, lonely: null as boolean | null,
})

/** 홈 날짜 · 시간 (RK-1, RK-9): 홈/추천 카드/순위/질문3 공유 */
export const selectionStore = createStore('nc:selection', { date: DEFAULT_DATE, hour: DEFAULT_HOUR as number })

/** 찜 (FV-1~3): 장소(또는 교보 지점) 이름만 */
export const favoriteStore = createStore('nc:favorites', { items: [] as string[] })
export const toggleFavorite = (name: string) =>
  favoriteStore.set((s) => ({ items: s.items.includes(name) ? s.items.filter((x) => x !== name) : [...s.items, name] }))

/** 코스 사용량 (PAY-1~3) + 결제(시연용) 상태 + 마지막 질문1·2 답 */
export const courseStore = createStore('nc:course', {
  used: [] as { date: string; firstPlace: string | null; at: string }[],
  paid: false,
  lastTolerance: 'some' as Tolerance,
  lastPurpose: 'any' as Purpose,
})

/** 진행 중인 코스 질문 답 (세션 단위) */
export const draftStore = createStore('nc:course-draft', {
  place: null as string | null, date: DEFAULT_DATE, hour: DEFAULT_HOUR as number,
  tolerance: 'some' as Tolerance, purpose: 'any' as Purpose, note: '',
})
