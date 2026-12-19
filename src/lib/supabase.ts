import { createClient } from '@supabase/supabase-js'
import { env } from '@/lib/env'
import { getAnonId } from '@/lib/store/device'

export const supabase = createClient(env.supabaseUrl, env.supabaseKey, { auth: { persistSession: false } })

/** VW-2: 장소가 화면에 보였을 때 호출 (같은 기기는 10분에 1명) */
export async function trackView(placeName: string) {
  await supabase.rpc('track_view', { p_place: placeName, p_anon: getAnonId() })
}
/** VW-1/4: 최근 10분 보는 사람 수. 5명 미만은 화면에서 숨김 */
export async function getViewCounts(placeNames: string[]): Promise<Record<string, number>> {
  const { data } = await supabase.rpc('view_counts', { p_places: placeNames })
  return Object.fromEntries((data ?? []).map((r: { place_name: string; viewers: number }) => [r.place_name, r.viewers]))
}
/** PAY-7: 코스 받은 기록(서버 백업). 기기 카운트가 기준 */
export async function logCourseUsage(firstPlace: string | null, date: string) {
  await supabase.from('course_usage').insert({ anon_id: getAnonId(), first_place: firstPlace, course_date: date })
}
