// 혼잡도 단계(1~4)와 값 종류(실측·예측·추정)를 DATA-MVP 의 GET /map 에서 받아 calc.ts 의 at() 에 덮어쓴다.
// 커플 밀도 · 솔로 쾌적 · 판정 계산식은 그대로 calc.ts 가 맡는다. 서버가 안 되면(잠듦 · 오류 · 끔) 앱에 넣어 둔 값(data.json)을 쓴다.
import { DATA_ENABLED, dataApi, type DataKind } from '@/lib/data/dataApi'
import { set } from '@/lib/store/solo'

const HOURS = [8, 11, 14, 17, 20, 23] // engine.ts 의 SLOTS 와 같은 순서
const KIND: Record<DataKind, 'obs' | 'fc' | 'est'> = { 실측: 'obs', 예측: 'fc', 추정: 'est' }
const FRESH_MS = 5 * 60_000 // 서버가 5분마다 실시간 값을 새로 받는다
const RETRY_MS = 20_000

export type LiveLevel = { v: number; src: 'obs' | 'fc' | 'est' }
type Entry = { slots?: Map<string, LiveLevel>[]; at: number; loading: boolean }
const cache = new Map<string, Entry>()

/** 서버 혼잡도의 서울시 실측 시각 'MM-DD HH:mm'. 받기 전에는 null (ES 모듈 live binding 이라 import 한 쪽에서 바뀐 값이 보인다) */
export let LIVE_AT: string | null = null

const kstToday = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10)
const toIso = (day: string) => (day === 'today' ? kstToday() : `${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6, 8)}`)

async function load(day: string, e: Entry) {
  e.loading = true
  try {
    const date = toIso(day)
    const maps = await Promise.all(HOURS.map((h) => dataApi.map(date, h)))
    e.slots = maps.map((m) => new Map(m.places.map((p) => [p.place_name, { v: Math.min(4, Math.max(1, Math.round(p.level))), src: KIND[p.kind] ?? 'est' }])))
    e.at = Date.now()
    if (day === 'today') {
      const t = (await dataApi.places(1).catch(() => null))?.places[0]?.time
      if (t) LIVE_AT = t.slice(5, 16)
    }
    set({}) // 화면 다시 그리기
  } catch {
    e.at = Date.now() - FRESH_MS + RETRY_MS // 잠깐 뒤 다시 시도. 그동안은 앱 값
  } finally {
    e.loading = false
  }
}

/** 그 날짜 · 시간대의 서버 혼잡도. 아직 없으면 undefined 를 돌려주고 뒤에서 받아 온다 */
export function liveLevel(name: string, day: string, slot: number): LiveLevel | undefined {
  if (!DATA_ENABLED) return undefined
  let e = cache.get(day)
  if (!e) cache.set(day, (e = { at: 0, loading: false }))
  if (!e.loading && Date.now() - e.at > FRESH_MS) void load(day, e)
  return e.slots?.[slot]?.get(name)
}
