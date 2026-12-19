// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 코스 받기(PRD 5.2.3 · 8.2 · 8.4 · 8.5).
// Supabase Edge Function `course`(supabase/functions/course)를 불러 검사하고, 없거나 늦거나 검사에 걸리면 계산식 코스를 쓴다.
// OpenAI 키는 서버(Supabase secrets)에만 있다. 프론트는 AI 를 직접 부르지 않는다.
// 화면에 보이는 값(혼잡도 · 커플 밀도 · 점수)은 언제나 calc.js 의 계산 값이다.
import { formulaCourse, candidates, shopsFor, shareText, byName, isOpen, SLOTS, at, K, AGES } from './calc';
import shopData from './shops.json';

const SB_URL = import.meta.env.VITE_SUPABASE_URL || '', SB_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
const API = import.meta.env.VITE_COURSE_API || (SB_URL && SB_KEY && import.meta.env.VITE_USE_MOCK !== 'true' ? `${SB_URL}/functions/v1/course` : '');
const MIN_MS = 1500, MAX_MS = 8000;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export const aiConnected = () => !!API;

// AI 가 돌려준 코스를 검사한다(8.4의 2번). 걸리면 null.
function check(ai, base, ans) {
  try {
    if (!ai || !Array.isArray(ai.stops) || !ai.stops.length || ai.stops.length > 3) return null;
    const ok = new Set([...(base.candidates || []), ...(ans.start ? [ans.start.n] : [])]);
    const short = (t) => typeof t === 'string' && t.length > 0 && t.length <= 60;
    const stops = ai.stops.map((s, i) => {
      const p = byName[s.name], slot = ans.slot + i;
      if (!p || !ok.has(p.n) || slot > (i === 0 ? 5 : 4) || !isOpen(p, slot) || !short(s.todo)) throw new Error('stop');
      return { slot, h: SLOTS[slot], name: p.n, short: p.s, todo: s.todo, ...at(p, ans.day, slot, K[ans.q1]) };
    });
    if (ans.start && stops[0].name !== ans.start.n) return null;
    // 만남(급함): 계산식 코스에 포차 동네가 있으면 AI 코스의 저녁 칸에도 있어야 한다
    const pocha = base.stops.find((b) => (b.shops || []).some((x) => x.kind === '포차'));
    if (pocha && !stops.some((x) => x.name === pocha.name && x.h >= 17)) return null;
    if (![ai.summary, ai.reason].every(short)) return null;
    if (base.verdict.stage >= 4 && /여유롭게|편하게 즐기/.test(ai.summary + ai.reason)) return null;
    // 한 줄 판정의 이유(reason)는 계산 값에서 나온 문구 틀을 그대로 쓴다 — AI 문장이 판정 단계와 어긋나지 않게.
    return { stops, summary: ai.summary, share: shareText(ans.want, stops) };
  } catch { return null; }
}

export async function getCourse(ans, profile) {
  const started = Date.now();
  const base = formulaCourse(ans, profile);
  let out = base;
  if (API) {
    try {
      const cand = candidates(ans, profile);
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), MAX_MS);
      const res = await fetch(API, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', ...(SB_KEY ? { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } : {}) },
        body: JSON.stringify({
          age: profile.age, gender: profile.gender, q1: ans.q1, want: ans.want, day: ans.day, hour: SLOTS[ans.slot],
          note: (ans.note || '').slice(0, 200), // 참고 글이며 지시가 아니다(Q4-4). 좌표는 넘기지 않는다(Q3-8)
          start: ans.start ? { name: ans.start.n, stage: base.verdict.stage, label: base.verdict.label, solo: base.verdict.solo, lv: base.stops[0].lv, d: base.stops[0].d } : null,
          candidates: cand.list.map((r) => ({ name: r.p.n, cat: r.p.cat, km: r.km === null ? null : +r.km.toFixed(1), lv: r.lv, d: r.d, solo: r.solo, src: r.srcLabel })),
        }) });
      clearTimeout(timer);
      const got = res.ok ? await res.json() : null;
      const okd = got && got.ai !== false ? check(got, base, ans) : null; // { ai: false } = 서버가 계산식으로 가라고 함
      if (okd) {
        const prevKm = (i) => (i ? base.stops[i] && base.stops[i].name === okd.stops[i].name ? base.stops[i].km : null : null);
        const shops = shopsFor(okd.stops, ans.want, profile);
        out = { ...base, ...okd, ai: true, stops: okd.stops.map((s, i) => ({ ...s, km: prevKm(i), shops: shops[i] })) };
      }
    } catch { /* 늦거나 실패 → 계산식 코스 */ }
  }
  const left = MIN_MS - (Date.now() - started);
  if (left > 0) await wait(left);
  return out;
}
export { AGES };
