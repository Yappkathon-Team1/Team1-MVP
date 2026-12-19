// PRD(솔로 대피소) 용어 <-> API enum 매핑. 문구는 초안(참석자 2 확정 전).
export const SERVICE_NAME = '솔로 대피소'

export const AGE_OPTIONS = [
  { value: '10', label: '10대' }, { value: '20', label: '20대' }, { value: '30', label: '30대' },
  { value: '40', label: '40대' }, { value: '50', label: '50대' }, { value: '60', label: '60대 이상' },
] as const
export const SEX_OPTIONS = [
  { value: 'M', label: '남성' }, { value: 'F', label: '여성' }, { value: 'N', label: '밝히지 않음' },
] as const
export const ageLabel = (v: string) => AGE_OPTIONS.find((o) => o.value === v)?.label ?? ''
export const sexLabel = (v: string) => SEX_OPTIONS.find((o) => o.value === v)?.label ?? ''

// 순위 칩 6개 (PRD 5.3.1)
export const RANK_CHIPS = [
  { value: 'shelter', label: '솔로 대피소' },
  { value: 'calm', label: '기 안 빨리는 곳' },
  { value: 'meet', label: '인연 명당' },
  { value: 'solo_meal', label: '혼밥 눈치 제로' },
  { value: 'hidden', label: '의외로 한산한 명소' },
  { value: 'kyobo', label: '오늘의 교보문고', event: true },
] as const
export type RankChip = (typeof RANK_CHIPS)[number]['value']

// 시간대 칩 (RK-7)
export const HOURS = [8, 11, 14, 17, 20, 23] as const
export type Hour = (typeof HOURS)[number]

// 기본: 성탄절 17시 (RK-1)
export const DEFAULT_DATE = '2026-12-25'
export const DEFAULT_HOUR: Hour = 17
export const EVENT_DATES: Record<string, string> = {
  '2026-12-24': '이브', '2026-12-25': '성탄절', '2026-12-31': '12월 31일', '2027-01-01': '1월 1일',
}
/** 캘린더에서 고를 수 있는 마지막 날 (예측 데이터 범위, Q3-1 / RK-3). 데이터 적재(#3) 뒤 조정 */
export const LAST_FORECAST_DATE = '2027-01-01'

// 혼잡도 (7.3)
export const LEVEL_NAMES = ['', '여유', '보통', '약간 붐빔', '붐빔'] as const
export const CROWD_SCORE = [0, 0, 33, 67, 100] as const

// 코스 질문 1: 커플 내성 (5.2.2). 미결 24 답: 선택지 2개. k = 솔로 쾌적 감점 크기 (7.3)
export const TOLERANCE_OPTIONS = [
  { value: 'any', label: '상관없어요', k: 0.5 },
  { value: 'none', label: '꼴도 보기 싫어요', k: 1.3 },
] as const
export type Tolerance = (typeof TOLERANCE_OPTIONS)[number]['value']
/** 순위 리스트 · 추천 장소 카드의 k (7.3, HR-5) */
export const DEFAULT_K = 1.0
export const toleranceK = (t: Tolerance) => TOLERANCE_OPTIONS.find((o) => o.value === t)?.k ?? DEFAULT_K

// 코스 질문 2: 무엇을 하고 싶나요 (5.2.2, 5.2.5). 하나만 고른다 (미결 28)
export const PURPOSE_OPTIONS = [
  { value: 'food', label: '맛집 탐방' },
  { value: 'activity', label: '액티비티' },
  { value: 'culture', label: '문화생활' },
  { value: 'meet_slow', label: '만남(여유)' },
  { value: 'meet_fast', label: '만남(급함)' },
  { value: 'any', label: '추천해주세요' },
] as const
export type Purpose = (typeof PURPOSE_OPTIONS)[number]['value']

// 한 줄 판정 4단계 (5.2.4)
export const VERDICT_TEXT = ['', '가도 좋아요', '시간만 바꾸세요', '각오하고 가세요', '오늘은 피하세요'] as const

export const FREE_COURSE_LIMIT = 2 // PAY-1
export const EXTRA_NOTE_MAX = 200 // Q4-3
export const VIEWERS_MIN = 5 // VW-4
