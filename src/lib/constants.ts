// PRD 용어 <-> 서버(solo-christmas API) enum 매핑. 문구는 초안(참석자 2 확정 전).
export const AGE_OPTIONS = [
  { value: '10', label: '10대' }, { value: '20', label: '20대' }, { value: '30', label: '30대' },
  { value: '40', label: '40대' }, { value: '50', label: '50대' }, { value: '60', label: '60대 이상' },
] as const
export const SEX_OPTIONS = [
  { value: 'M', label: '남성' }, { value: 'F', label: '여성' }, { value: 'N', label: '밝히지 않음' },
] as const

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

// 날짜 칩 (RK-2). 기본: 성탄절 17시 (RK-1)
export const DEFAULT_DATE = '2026-12-25'
export const DEFAULT_HOUR: Hour = 17
export const EVENT_DATES: Record<string, string> = {
  '2026-12-24': '이브', '2026-12-25': '성탄절', '2026-12-31': '12월 31일', '2027-01-01': '새해',
}

// 코스 질문 1: 커플 내성 (5.2.2) -> 서버 tolerance
export const TOLERANCE_OPTIONS = [
  { value: 'any', label: '상관없어요' },
  { value: 'some', label: '적당히만' },
  { value: 'none', label: '꼴도 보기 싫어요' },
] as const
export type Tolerance = (typeof TOLERANCE_OPTIONS)[number]['value']

// 코스 질문 2: 하고 싶은 것 (5.2.5). 서버 enum 미확정 -> 서버 담당과 맞출 것
export const PURPOSE_OPTIONS = [
  { value: 'food', label: '맛집 탐방' },
  { value: 'activity', label: '액티비티' },
  { value: 'meet_fast', label: '만남(급함)' },
  { value: 'meet_slow', label: '만남(여유)' },
  { value: 'culture', label: '문화 생활' },
  { value: 'any', label: '상관없어요' },
] as const
export type Purpose = (typeof PURPOSE_OPTIONS)[number]['value']

export const FREE_COURSE_LIMIT = 2 // PAY-1
export const EXTRA_NOTE_MAX = 200 // Q4-3
