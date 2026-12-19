// Supabase RPC / Edge Function 응답 타입 (API 계약, 이슈 #1)
// 예시 응답: src/mocks/*.json. 서버 구현: supabase/migrations (RPC), supabase/functions/course
export type ValueKind = '실측' | '예측' | '추정'
export type LevelName = '여유' | '보통' | '약간 붐빔' | '붐빔'

export interface PlaceBase {
  place_name: string; short_name?: string; gu: string; category: string; lat: number; lng: number
  photo_url?: string | null
}
export interface CrowdPlace extends PlaceBase {
  level: 1 | 2 | 3 | 4; level_name: LevelName; kind: ValueKind
  people: [number, number]; couple_density: number; comfort: number
}

/** search_places(p_q): 121곳 자동완성 + 별칭. matched=false면 비슷한 3곳 (AN-2~4) */
export interface SearchResult { matched: boolean; places: PlaceBase[] }

/** nearby_places(...): 가까운 곳(km) 또는 위치가 없으면 쾌적 상위(km=null) (Q3-3, Q3-7) */
export type NearbyPlace = CrowdPlace & { km: number | null }

/** get_ranking(...) (5.3, 5.4) */
export interface RankingItem extends CrowdPlace {
  rank: number; score: number; line?: string
  // kyobo 칩 전용 (KB-5)
  branch?: string; area?: string; male?: number; female?: number; young?: number; open?: boolean; closes?: string
}
export interface RankingResponse {
  chip: string; name: string; date: string; hour: number; count: number; places: RankingItem[]
}

export interface Verdict {
  step: 1 | 2 | 3 | 4; text: string; comfort: number; reason: string
  reason_source: 'AI 문장' | '문구 틀'; better_hour: number | null; note: string | null
}

/** get_recommend(...) 추천 장소 카드 (5.7, 7.8) */
export interface RecommendResponse extends CrowdPlace {
  date: string; hour: number; matched: string[]; verdict: Verdict; reason: string; reason_source: 'AI 문장' | '문구 틀'
}

export interface TimelineSlot { hour: number; level: number; level_name: LevelName; people: [number, number]; comfort: number; kind: ValueKind }

/** get_judge(...) 근거 블록 (5.2.4의 4~10) */
export interface JudgeResponse {
  place: PlaceBase; date: string; hour: number; verdict: Verdict
  couple: { density: number; rank: number; of: number; young: number; date_pay: number | null; visitor: number; kind: ValueKind }
  crowd: { level: number; level_name: LevelName; people: [number, number]; surge: number; kind: ValueKind }
  timeline: TimelineSlot[]
  people: { male: number; female: number; my_age: string; my_age_share: number; meet_score: number; ages: Record<string, number>; kind: ValueKind }
  solo_meal: { share: number; grade: '쉬움' | '보통' | '어려움'; count: number; kind: ValueKind; basis: string } | null
  instead: (CrowdPlace & { km: number })[]
  realtime_at: string
}

// ---- 코스 추천 (5.2 / 8.2): functions.invoke('course') ----
export interface CourseRequest {
  date: string; hour: number; age: string; sex: string
  tolerance: string; purpose: string
  place?: string | null // null = 못 정했어요
  note?: string // 추가 정보(200자). 서버·DB 저장 금지 (Q4-4)
  origin_km?: Record<string, number> // 위치 좌표는 넘기지 않고 후보까지 거리만 (Q3-8)
  redo?: boolean // 결과 화면의 「다시 짜기」 (CR-6, 무료 횟수 미차감)
}
export interface CourseShop {
  category: string; count?: number
  name?: string; rating?: number; why?: string; source?: string // 결제 후에만 채워 보여 줌 (PAY-4, 5)
}
export interface CourseStop extends CrowdPlace {
  hour: number; todo: string; km_from_prev: number | null
  shops?: CourseShop[]
}
export interface CourseResponse {
  source: 'AI 추천' | '계산식'
  summary: string; share_line?: string
  stops: CourseStop[]
  better_hour: number | null // 시작 시간 제안 (5.2.4의 2)
  judge: JudgeResponse // 첫 장소 기준 근거 블록
}
