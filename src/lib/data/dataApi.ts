// DATA-MVP(데이터 서버) 클라이언트. 레포: Yappkathon-Team1/DATA-MVP, 필드 설명은 그 레포의 docs/API.md
// 인증키 없는 공개 GET API라 프론트에서 바로 부른다. 키를 이 파일이나 .env 에 넣지 않는다.
import { env } from '@/lib/env'

const DEFAULT_URL = 'https://solo-christmas-ns58.onrender.com'
const BASE = (env.dataApiUrl || DEFAULT_URL).replace(/\/$/, '')

/** VITE_DATA_API_URL=off 이거나 VITE_USE_MOCK=true 면 데이터 서버를 부르지 않고 앱에 넣어 둔 값(data.json)만 쓴다 */
export const DATA_ENABLED = !env.useMock && env.dataApiUrl !== 'off'

export type DataKind = '실측' | '예측' | '추정'

/** GET /map 의 장소 한 곳 */
export type MapPlace = {
  place_name: string; gu: string; category: string; lat: number; lng: number
  level: number; level_name: string; kind: DataKind; people: [number, number]
  couple_density: number; comfort: number; date_spot: boolean; male: number; female: number; young: number
}
export type MapResponse = { date: string; hour: number; places: MapPlace[] }

/** GET /places 의 카드 (time = 서울시 실측 시각 'YYYY-MM-DD HH:mm') */
export type PlaceCard = { place_name: string; level: number; level_name: string; time: string; estimated: boolean } & Record<string, unknown>
export type PlacesResponse = { count: number; places: PlaceCard[] }

type Query = Record<string, string | number | undefined | null>

async function get<T>(path: string, query: Query = {}, timeoutMs = 10_000): Promise<T> {
  const url = new URL(BASE + path)
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null) url.searchParams.set(k, String(v))
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: ctl.signal })
    if (!res.ok) throw new Error(`DATA-MVP ${path} ${res.status}`)
    return (await res.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

/** date 는 'YYYY-MM-DD' (오늘 ~ 2027-01-31), hour 는 0~23 */
export const dataApi = {
  map: (date: string, hour: number) => get<MapResponse>('/map', { date, hour }),
  places: (limit = 1) => get<PlacesResponse>('/places', { limit }),
  // 화면 단위 응답. 아직 화면에서 쓰지 않는다(값은 calc.ts 가 계산). 응답 예시는 DATA-MVP/examples
  judge: (q: Query) => get<Record<string, unknown>>('/judge', q),
  ranking: (q: Query) => get<Record<string, unknown>>('/ranking', q),
  recommend: (q: Query) => get<Record<string, unknown>>('/recommend', q),
}

/** Render 무료 서버는 15분 동안 요청이 없으면 잠들고 첫 요청에 약 1분 걸린다. 앱을 열 때 미리 깨운다 */
export function warmUp() {
  if (DATA_ENABLED) get('/places', { limit: 1 }, 90_000).catch(() => {})
}
