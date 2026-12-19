// solo-christmas API 응답 타입 (src/mocks/*.json 실제 응답 기준, 2026-12-19 14:4x)
export type ValueKind = '실측' | '예측' | '추정'
export type LevelName = '여유' | '보통' | '약간 붐빔' | '붐빔'

export interface PlaceBase {
  place_name: string; gu: string; category: string; lat: number; lng: number
}
export interface CrowdPlace extends PlaceBase {
  level: 1 | 2 | 3 | 4; level_name: LevelName; kind: ValueKind
  people: [number, number]; couple_density: number; comfort: number
}
export interface RankingItem extends CrowdPlace {
  rank: number; score: number; line?: string
  // kyobo 칩 전용
  branch?: string; area?: string; male?: number; female?: number; young?: number; open?: boolean; closes?: string
}
export interface RankingResponse {
  chip: string; name: string; date: string; hour: number; count: number; places: RankingItem[]
}
export interface Verdict {
  step: 1 | 2 | 3 | 4; text: string; comfort: number; reason: string
  reason_source: 'AI 문장' | '문구 틀' | string; better_hour: number | null; note: string | null
}
export interface RecommendResponse extends CrowdPlace {
  date: string; hour: number; matched: string[]; verdict: Verdict; reason: string; reason_source: string
}
export interface TimelineSlot { hour: number; level: number; level_name: LevelName; people: [number, number]; comfort: number; kind: ValueKind }
export interface JudgeResponse {
  place: PlaceBase; date: string; hour: number; verdict: Verdict
  couple: { density: number; rank: number; of: number; young: number; date_pay: number | null; visitor: number; kind: ValueKind }
  crowd: { level: number; level_name: LevelName; people: [number, number]; surge: number; kind: ValueKind }
  timeline: TimelineSlot[]
  people: { male: number; female: number; my_age: string; my_age_share: number; meet_score: number; ages: Record<string, number>; kind: ValueKind }
  solo_meal: { share: number; grade: '쉬움' | '보통' | '어려움'; count: number; kind: ValueKind; basis: string } | null
  instead: (CrowdPlace & { km: number })[]
  course: (CrowdPlace & { date: string; hour: number; km: number })[]
  block_order: string[]; realtime_at: string; other_matches: string[]
}

// ---- 코스 추천 (PRD 5.2 / 8.2) : 서버 엔드포인트 아직 없음. 서버 담당과 이 계약으로 맞춘다 ----
export interface CourseRequest {
  date: string; hour: number; age: string; sex: string
  tolerance: string; purpose: string
  place?: string | null // null = 못 정했어요
  note?: string // 추가 정보(200자, 저장 금지)
  origin_km?: Record<string, number> // 위치는 넘기지 않고 거리만 (Q3-8)
}
export interface CourseStop extends CrowdPlace {
  hour: number; todo: string; km_from_prev: number | null
  shops?: { category: string; name?: string; rating?: number; why?: string }[] // name/why는 결제 후
}
export interface CourseResponse {
  source: 'AI 추천' | '계산식'
  summary: string; share_line?: string
  stops: CourseStop[]
  judge: JudgeResponse // 첫 장소 기준 근거 블록
}
