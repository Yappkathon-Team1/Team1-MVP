// 앱이 켜질 때 데이터 서버의 최신 실측을 한 번 받아 data.json 값에 덮어쓴다.
// 서버가 3초 안에 답하지 않거나 값이 이상하면 data.json 을 그대로 쓴다.
// 개발자 모드(시연용)를 켜면 서버 대신 12-19 10:50 에 받아 둔 실측(data-1050.json)을 쓴다.
import raw from './data.json'

const API = import.meta.env.VITE_DATA_API || 'https://solo-christmas-ns58.onrender.com'
const TODAY = '2026-12-19' // calc.ts 의 'today' 와 같은 날

type Live = { m: number; f: number; a: number[]; res: number; rsb: [string, number, number][] | null; today: [number, number, number][] }
type Place = Omit<Live, 'today' | 'rsb'> & { n: string; rsb?: [string, number, number][]; v: number[]; l: number[] }

export let asOf = '12-19 15:40' // data.json 의 실측 기준 시각

const DEV_KEY = 'nc:dev-time'
/** 개발자 모드: 12-19 10:50 실측으로 보는 중인지. 점수는 앱이 켜질 때 한 번 계산되므로 바꾸면 새로 연다 */
export const isDev1050 = (() => { try { return localStorage.getItem(DEV_KEY) === '1050' } catch { return false } })()
export function setDev1050(on: boolean) {
  if (on) localStorage.setItem(DEV_KEY, '1050')
  else localStorage.removeItem(DEV_KEY)
  location.href = '/'
}

export async function loadLive() {
  if (isDev1050) {
    const snap = (await import('./data-1050.json')).default as unknown as Record<string, Partial<Place>>
    for (const p of raw as unknown as Place[]) Object.assign(p, snap[p.n])
    asOf = '12-19 10:50'
    return
  }
  try {
    const res = await fetch(`${API}/app-data`, { signal: AbortSignal.timeout(3000) })
    const d = (await res.json()) as { date: string; as_of: string; places: Record<string, Live> }
    const list = raw as unknown as Place[]
    if (!res.ok || d.date !== TODAY || !list.every((p) => d.places[p.n]?.a.length === 6)) return
    for (const p of list) {
      const x = d.places[p.n]
      Object.assign(p, { m: x.m, f: x.f, a: x.a, res: x.res, ...(p.rsb && x.rsb ? { rsb: x.rsb } : {}) })
      for (const [i, people, level] of x.today) { p.v[i] = people; p.l[i] = level }
    }
    asOf = d.as_of
  } catch { /* 저장된 값 사용 */ }
}
