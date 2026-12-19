// 화면이 쓰는 한 덩어리 상태. 기기 저장은 팀 스토어(nc:profile · nc:selection · nc:favorites · nc:course)에 하고,
// 받은 코스 내용 · 고른 칩처럼 팀 스토어에 자리가 없는 것만 nc:solo 에 둔다.
// 추가 정보 글과 위치는 저장하지 않는다(Q3-8 · Q4-4) — draft 는 메모리에만 있다.
import { useSyncExternalStore } from 'react'
import { createStore } from './createStore'
import { profileStore, selectionStore, favoriteStore, courseStore } from './index'
import { AGE_OPTIONS, SEX_OPTIONS, FREE_COURSE_LIMIT, type Purpose } from '@/lib/constants'

export const FREE = FREE_COURSE_LIMIT
export type Profile = { age: string; gender: string; lonely: boolean | null }
export type Draft = { place: string | null; day: string; slot: number; q1: number; want: string | null; note: string; pos: { lat: number; lng: number } | null; pick?: string | null }
export type State = {
  profile: Profile | null; likes: string[]; courses: any[]; used: number; paid: boolean
  q1: number; want: string | null; day: string; slot: number; chip: string; seenTip: boolean
  draft: Draft | null
}
// 질문 1 은 이 화면에서 3단계(TECHNICAL.md 3.3: w 0.2 / 0.6 / 0.8)라, 공용 Tolerance(2단계)와 따로 nc:solo 에 둔다.
const extra = createStore('nc:solo', { courses: [] as any[], chip: 'shelter', seenTip: false, q1: 1, want: null as string | null })
const WANT_VAL: Record<string, Purpose> = { '맛집 탐방': 'food', '액티비티': 'activity', '만남(급함)': 'meet_fast', '만남(여유)': 'meet_slow', '문화 생활': 'culture', '상관없어요': 'any' }

const HOURS = [8, 11, 14, 17, 20, 23]
const lab = (opts: readonly { value: string; label: string }[], v: string) => opts.find((o) => o.value === v)?.label ?? ''
const val = (opts: readonly { value: string; label: string }[], l: string | null) => opts.find((o) => o.label === l)?.value
const ymd = (d: string) => d.replace(/-/g, '')
const dash = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`

function load(): State {
  const p = profileStore.get(), sel = selectionStore.get(), c = courseStore.get(), x = extra.get()
  return {
    profile: p.onboarded ? { age: lab(AGE_OPTIONS, p.age) || '30대', gender: lab(SEX_OPTIONS, p.sex) || '밝히지 않음', lonely: p.lonely } : null,
    likes: favoriteStore.get().items,
    courses: x.courses, chip: x.chip, seenTip: x.seenTip,
    used: c.used.length, paid: c.paid,
    q1: x.q1, want: x.want,
    day: ymd(sel.date), slot: Math.max(0, HOURS.indexOf(sel.hour)),
    draft: null,
  }
}
let state: State = load()
const subs = new Set<() => void>()

function save(prev: State) {
  const s = state
  try {
    if (s.profile !== prev.profile) {
      profileStore.set(s.profile
        ? { onboarded: true, age: val(AGE_OPTIONS, s.profile.age) ?? '', sex: val(SEX_OPTIONS, s.profile.gender) ?? 'N', lonely: s.profile.lonely }
        : { onboarded: false, age: '', sex: '', lonely: null })
    }
    if (s.day !== prev.day || s.slot !== prev.slot) selectionStore.set({ date: dash(s.day), hour: HOURS[s.slot] })
    if (s.likes !== prev.likes) favoriteStore.set({ items: s.likes })
    if (s.paid !== prev.paid || s.q1 !== prev.q1 || s.want !== prev.want) {
      courseStore.set({ paid: s.paid, lastTolerance: s.q1 === 2 ? 'none' : 'any', lastPurpose: (s.want && WANT_VAL[s.want]) || 'any' })
    }
    if (s.courses !== prev.courses || s.chip !== prev.chip || s.seenTip !== prev.seenTip || s.q1 !== prev.q1 || s.want !== prev.want) extra.set({ courses: s.courses, chip: s.chip, seenTip: s.seenTip, q1: s.q1, want: s.want })
  } catch { /* 저장 실패는 무시 */ }
}
export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const prev = state
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  save(prev)
  subs.forEach((f) => f())
}
export const get = () => state
export function useStore() { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => state) }

// ---- 화면 이동: React Router(src/app/router.tsx)의 경로로 바꿔 보낸다. AppShell 이 navigate 를 꽂아 준다.
type Go = (to: string | number, opts?: { replace?: boolean; state?: unknown }) => void
let go: Go = () => {}
export function bindNavigate(fn: Go) { go = fn }
const PATHS: Record<string, (p: any) => string> = {
  home: () => '/', onboarding: () => '/onboarding', search: () => '/search', profile: () => '/profile', paywall: () => '/paywall',
  q: (p) => `/course/questions/${p.step ?? 1}`, loading: () => '/course/loading',
  result: (p) => `/course/result?id=${encodeURIComponent(p.id ?? '')}`,
}
export function nav(name: string, params: Record<string, unknown> = {}) { go(PATHS[name](params), { state: params }); window.scrollTo(0, 0) }
export function replace(name: string, params: Record<string, unknown> = {}) { go(PATHS[name](params), { replace: true, state: params }); window.scrollTo(0, 0) }
export function back() { if (window.history.state?.idx > 0) go(-1); else go('/', { replace: true }) }
export function home() { set({ draft: null }); go('/', { replace: true }); window.scrollTo(0, 0) }

// ---- 찜(FV-1 ~ 4)
export function toggleLike(name: string) { set((s) => ({ likes: s.likes.includes(name) ? s.likes.filter((n) => n !== name) : [...s.likes, name] })) }

// ---- 코스 추천 시작(PAY-2: 3회째는 질문 전에 결제 유도)
export function startCourse(place: string | null = null) {
  const s = state
  if (s.used >= FREE && !s.paid) return nav('paywall', { place })
  set({ draft: { place, day: s.day, slot: s.slot, q1: s.q1, want: s.want, note: '', pos: null, pick: place ? place : undefined } })
  nav('q', { step: 1 })
}
// 홈의 순위 줄 · 추천 카드에서 장소를 고르면 질문 없이 바로 코스 결과로 간다(12-19).
// 답은 지난번 값, 없으면 기본값(커플 적당히 · 상관없어요). 해커톤 시연용이라 무료 횟수로 막지 않는다.
export function quickCourse(place: string) {
  const s = state
  set({ draft: { place, day: s.day, slot: s.slot, q1: s.q1, want: s.want || '상관없어요', note: '', pos: null, pick: place } })
  nav('loading')
}
export function setDraft(patch: Partial<Draft>) { set((s) => ({ draft: { ...(s.draft as Draft), ...patch } })) }
// 받은 코스 저장. count = 무료 횟수에 넣을지(다시 짜기 · 다시 열기는 false)
export function saveCourse(course: any, count: boolean) {
  if (count) {
    const first = course.startFixed ? course.stops[0].name : null
    courseStore.set((c) => ({ used: [...c.used, { date: dash(course.day), firstPlace: first, at: new Date().toISOString() }] }))
    logUsage(first, dash(course.day))
  }
  set((s) => ({ courses: [course, ...s.courses.filter((c) => c.id !== course.id)].slice(0, 20), used: courseStore.get().used.length, q1: course.q1, want: course.want }))
}
// PAY-7: 서버 백업. 환경 변수가 없으면 건너뛴다(기기 카운트가 기준).
function logUsage(first: string | null, date: string) {
  if (!import.meta.env.VITE_SUPABASE_URL) return
  import('@/lib/supabase').then((m) => m.logCourseUsage(first, date)).catch(() => {})
}
export function resetAll() {
  for (const k of ['nc:profile', 'nc:selection', 'nc:favorites', 'nc:course', 'nc:course-draft', 'nc:solo']) localStorage.removeItem(k)
  location.href = '/'
}
