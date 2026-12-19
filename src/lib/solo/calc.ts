// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 계산 모듈: PRD 7장(계산식) · 5.2.4(판정) · 5.2.5(후보) · 8.3 · 8.5(계산식 코스).
// 값 · 순위 · 판정은 모두 여기서 낸다. AI 는 문장과 고르기만 맡는다(lib/course.js).
import raw from './data.json';
import { asOf } from './live';
import photos from './photos.json';
import shopData from './shops.json';
import { createEngine, SLOTS, LV, SPOT, VIBE, VIBE_NIGHT, VIBE_LATE_OFF, DAYTIME, shortName, dayInfo, km, josa, ieyo } from './engine';
// 혼잡도 단계를 말로: 실측은 「여유예요」, 예측 · 추정은 단정하지 않고 「여유로 보여요」(8.4)
export const sayLv = (name, src) => (src === 'obs' ? ieyo(name) : josa(name, '으로/로') + ' 보여요');
// 한강 남쪽 장소(121곳 전체에 직접 표시 · PRD 7.6). 노들섬은 양쪽 다 된다.
const SOUTH = new Set('구로역|서울대공원|광나루한강공원|잠실한강공원|반포한강공원|안양천|신정네거리역|잠원한강공원|선릉역|역삼역|청담동 명품거리|고속터미널역|잠실역|신도림역|잠실롯데타워·석촌호수|가락시장|영등포 타임스퀘어|강남 MICE 관광특구|서울 암사동 유적|강서한강공원|잠실종합운동장|서울식물원·마곡나루역|가산디지털단지역|천호역|노량진|오목교역·목동운동장|압구정로데오거리|장지역|잠실 관광특구|고덕역|잠실새내역|가로수길|올림픽공원|서울대입구역|양화한강공원|구로디지털단지역|총신대입구(이수)역|보라매공원|여의도|송리단길·호수단길|청계산|발산역|서리풀공원·몽마르뜨공원|양재역|신논현역·논현역|신림역|교대역|강남역|사당역|여의도한강공원|여의서로|고척돔|대림역|김포공항'.split('|'));
const sameBank = (a, b) => a.n === '노들섬' || b.n === '노들섬' || SOUTH.has(a.n) === SOUTH.has(b.n);

export { SLOTS, LV, shortName, josa };
export const places = raw;
const eng = createEngine(places);
export const byName = Object.fromEntries(places.map((p) => [p.n, p]));

// ---- 날짜
export const SNAPSHOT = asOf; // 실측 기준 시각(live.ts)
export const DAYS = ['today', '20261220', '20261221', '20261222', '20261223', '20261224', '20261225', '20261226', '20261227', '20261228', '20261229', '20261230', '20261231', '20270101'];
export const DATE_CHIPS = [
  { k: 'today', t: '오늘' }, { k: '20261220', t: '이번 주말' }, { k: '20261224', t: '이브', ev: true }, { k: '20261225', t: '성탄절', ev: true },
  { k: '20261226', t: '다음 주말' }, { k: '20261231', t: '12월 31일', ev: true }, { k: '20270101', t: '1월 1일', ev: true },
];
const TAG = { today: '오늘', '20261224': '이브', '20261225': '성탄절', '20261231': '연말', '20270101': '새해' };
export function dayLabel(day) { const i = dayInfo(day); return `${i.m}월 ${i.d}일${TAG[day] ? ' ' + TAG[day] : `(${i.wd})`}`; }
export const dayShort = (day) => TAG[day] && day !== 'today' ? TAG[day] : (() => { const i = dayInfo(day); return `${i.m}월 ${i.d}일`; })();
export const whenLabel = (day, slot) => `${dayLabel(day)} · ${SLOTS[slot]}시`;
export { dayInfo };

// ---- 장소 한 곳의 값
export const SRC_LABEL = { obs: '실측', fc: '예측', est: '추정' };
const CG = [0, 0, 33, 67, 100];
// 질문 1 의 답 → 커플 밀도에 주는 무게 w (TECHNICAL.md 3.3). 상관없어요 0.2 / 적당히만 0.6 / 꼴도 보기 싫어요 0.8
export const K = [0.2, 0.6, 0.8];
export const AGES = ['10대', '20대', '30대', '40대', '50대', '60대 이상'];

export function isOpen(p, slot) {
  const h = SLOTS[slot];
  return !(h >= 17 && DAYTIME.has(p.n)) && !(h >= 23 && (p.cat === '공원' || p.cat === '고궁·문화유산' || VIBE_LATE_OFF.has(p.n))) && !(h >= 20 && p.n.includes('시장'));
}
export function at(p, day, slot, k = 0.6) {
  const l = eng.level(p, { day, slot });
  const d = eng.density(p, l.v);
  // 솔로 쾌적 = 100 - (w × 커플 밀도 + (1 - w) × 혼잡 점수)
  const solo = Math.max(0, Math.round(100 - (k * d + (1 - k) * CG[l.v])));
  return { lv: l.v, lvName: LV[l.v], src: l.src, srcLabel: SRC_LABEL[l.src], d, solo };
}
export const vibeOf = (p, slot) => (SLOTS[slot] >= 17 && VIBE_NIGHT[p.n]) || VIBE[p.n] || null;
export const worthVisit = (p) => !!(VIBE[p.n] || SPOT.has(p.n));
const young = (p) => p.a[1] + p.a[2];

// 인연 점수(7.4)
export function matchScore(p, profile, useYoung = false) {
  const opp = profile.gender === '남성' ? p.f : profile.gender === '여성' ? p.m : 100 - Math.abs(p.m - p.f);
  const age = useYoung ? young(p) : p.a[Math.max(0, AGES.indexOf(profile.age))];
  return +(opp * age / 100).toFixed(1);
}
// 혼밥 용이도(7.5)
const EASY = ['한식', '기타요식', '제과/커피/패스트푸드', '편의점'];
const FOOD = ['한식', '기타요식', '제과/커피/패스트푸드', '일식/중식/양식'];
export function easyEat(p) {
  if (!p.rsb || !p.rsb.length) return null;
  const tot = p.rsb.reduce((s, x) => s + x[1], 0);
  const share = p.rsb.filter((x) => EASY.includes(x[0])).reduce((s, x) => s + x[1], 0) / tot;
  let g = share >= 0.7 ? 0 : share >= 0.5 ? 1 : 2;
  const dine = eng.dineShare(p);
  const down = dine !== null && dine > 0.4;
  if (down) g = Math.min(2, g + 1);
  return { share: Math.round(share * 100), grade: ['쉬움', '보통', '어려움'][g], dine: dine === null ? null : Math.round(dine * 100), down };
}
const foodShare = (p) => (p.rsb ? p.rsb.filter((x) => FOOD.includes(x[0])).reduce((s, x) => s + x[1], 0) / p.rsb.reduce((s, x) => s + x[1], 0) : 0);
const cultureShare = (p) => (p.ev && p.ev[0] >= 2000 ? p.ev[3] / p.ev[0] : 0);

// 커플 밀도 순위(121곳 중) · 근거 칩
export function densityRank(p, day, slot) {
  return 1 + places.map((q) => ({ q, d: at(q, day, slot).d })).sort((a, b) => b.d - a.d).findIndex((x) => x.q === p);
}
export function densityChips(p) {
  const ds = eng.dateShare(p);
  return [`20 · 30대 ${Math.round(young(p))}%`, ds === null ? null : `데이트 업종 결제 ${Math.round(ds * 100)}%`, `방문객 ${Math.round(100 - p.res)}%`].filter(Boolean);
}

// ---- 한 줄 판정(5.2.4)
export const VERDICTS = ['', '가도 좋아요', '시간만 바꾸세요', '각오하고 가세요', '오늘은 피하세요'];
export const MATCH_VERDICTS = ['', '노려볼 만해요', '또래가 적어요'];
export function verdict(p, day, slot, k = 0.6) {
  const me = at(p, day, slot, k);
  if (me.solo >= 65) return { stage: 1, label: VERDICTS[1], solo: me.solo, better: null };
  const near = [slot - 1, slot + 1].filter((s) => s >= 0 && s <= 5 && isOpen(p, s)).map((s) => ({ slot: s, h: SLOTS[s], ...at(p, day, s, k) })).filter((x) => x.solo >= 65).sort((a, b) => b.solo - a.solo);
  if (near.length) return { stage: 2, label: VERDICTS[2], solo: me.solo, better: near[0] };
  if (me.solo >= 25) return { stage: 3, label: VERDICTS[3], solo: me.solo, better: null };
  return { stage: 4, label: VERDICTS[4], solo: me.solo, better: null };
}
// 만남: 인연 점수로 판정. 문턱은 미정(미결 25) → 121곳 중 위 3분의 1이면 「노려볼 만해요」(임시 기준)
export function verdictMatch(p, profile) {
  const s = matchScore(p, profile);
  const all = places.map((q) => matchScore(q, profile)).sort((a, b) => b - a);
  const rank = 1 + all.filter((x) => x > s).length;
  return { stage: rank <= Math.ceil(places.length / 3) ? 1 : 2, label: rank <= Math.ceil(places.length / 3) ? MATCH_VERDICTS[1] : MATCH_VERDICTS[2], score: s, rank };
}
export const daySlots = (p, day, k = 0.6) => SLOTS.map((h, s) => ({ h, slot: s, open: isOpen(p, s), ...at(p, day, s, k) }));

// ---- 대신 여기(7.6)
export function alternatives(p, day, slot, k = 0.6) {
  const me = at(p, day, slot, k);
  return places.filter((q) => q !== p && isOpen(q, slot) && km(p, q) <= 3 && sameBank(p, q))
    .map((q) => ({ p: q, km: km(p, q), ...at(q, day, slot, k) }))
    .filter((x) => x.lv <= 2 && x.d < me.d - 10)
    .sort((a, b) => (worthVisit(b.p) ? 1 : 0) - (worthVisit(a.p) ? 1 : 0) || (b.solo - 5 * b.km) - (a.solo - 5 * a.km)).slice(0, 2);
}

// ---- 순위 리스트(5.3)
export const CHIPS = [
  { id: 'shelter', t: '솔로 대피소' }, { id: 'calm', t: '기 안 빨리는 곳' }, { id: 'match', t: '인연 명당' },
  { id: 'eat', t: '혼밥 눈치 제로' }, { id: 'surprise', t: '의외로 한산한 명소' }, { id: 'kyobo', t: '오늘의 교보문고', ev: true },
];
// 보는 사람 수: 집계 서버가 없어 시연용 예시 값(VW-6). 장소 이름으로 고정된 수를 만든다.
export function viewers(name) { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 9973; return h % 47; }
// 순위 한 줄 문구: 문구 틀(8.5). AI 가 쓴 문장이 아니다.
function line(chip, r, h, profile) {
  const s = r.p.s, may = r.src === 'obs' ? '이에요' : '로 보여요';
  if (chip === 'shelter') return `${s}, ${h}시 ${sayLv(r.lvName, r.src)}. 커플 밀도 ${r.d}점이라 혼자 걸어도 시선이 편해요.`;
  if (chip === 'calm') return `${s}, ${h}시 ${sayLv(r.lvName, r.src)}. 사람에 치일 일이 적어요.`;
  if (chip === 'match') return `${s}, ${profile.gender === '여성' ? '남성' : '여성'} ${profile.gender === '여성' ? r.p.m : r.p.f}%에 20 · 30대가 ${Math.round(young(r.p))}%예요(최근 실측).`;
  if (chip === 'eat') return `${s}, 혼밥 쉬운 업종 결제가 ${r.easy.share}%예요. 혼자 들어가기 편한 동네예요.`;
  return `${s}, ${h}시 ${sayLv(r.lvName, r.src)}. 데이트 명소인데 커플 밀도는 ${r.d}점이에요.`;
}
export function rank(chip, day, slot, profile) {
  const h = SLOTS[slot];
  let rows = places.filter((p) => isOpen(p, slot)).map((p) => ({ p, ...at(p, day, slot) }));
  if (chip === 'shelter') rows = rows.filter((r) => worthVisit(r.p) || r.p.cat === '공원' || r.p.cat === '고궁·문화유산').sort((a, b) => (a.lv <= 2 ? 0 : 1) - (b.lv <= 2 ? 0 : 1) || b.solo - a.solo); // 솔로 쾌적 높은 순 · 보통 이하 우선
  else if (chip === 'calm') rows = rows.filter((r) => worthVisit(r.p)).sort((a, b) => a.lv - b.lv || a.d - b.d);
  else if (chip === 'match') rows = rows.map((r) => ({ ...r, ms: matchScore(r.p, profile, true) })).sort((a, b) => b.ms - a.ms);
  else if (chip === 'eat') rows = rows.map((r) => ({ ...r, easy: easyEat(r.p) })).filter((r) => r.easy && r.p.rsb.length >= 4 && r.p.rsb.reduce((s, x) => s + x[1], 0) >= 30).sort((a, b) => b.easy.share - a.easy.share);
  else if (chip === 'surprise') rows = rows.filter((r) => SPOT.has(r.p.n)).sort((a, b) => a.lv - b.lv || a.d - b.d); // 데이트 명소 30곳 중 혼잡도 낮은 순
  return rows.slice(0, 10).map((r, i) => ({ ...r, i: i + 1, name: r.p.s, text: line(chip, r, h, profile), viewers: viewers(r.p.n),
    chips: i === 0 ? [`커플 밀도 ${r.d}`, `솔로 쾌적 ${r.solo}`] : null }));
}
// 오늘의 교보문고(5.4): 지점 값이 아니라 지점이 있는 일대의 값
const KYOBO = { '가든파이브점': ['장지역', 0.18, '21:00'], '강남점': ['신논현역·논현역', 0.49, '22:00'], '건대스타시티점': ['건대입구역', 0.29, '22:00'], '광화문점': ['광화문·덕수궁', 0.06, '22:00'], '동대문점': ['DDP(동대문디자인플라자)', 0.3, '21:30'], '목동점': ['오목교역·목동운동장', 0.17, '21:30'], '수유점': ['수유역', 0.3, '21:30'], '영등포점': ['영등포 타임스퀘어', 0.3, '22:00'], '원그로브점': ['서울식물원·마곡나루역', 0.88, '22:00'], '이화여대점': ['신촌·이대역', 0.84, '19:00'], '잠실점': ['잠실역', 0.27, '22:00'], '천호점': ['천호역', 0.14, '21:30'], '청량리점': ['청량리 제기동 일대 전통시장', 0.68, '20:30'], '합정점': ['합정역', 0.09, '22:00'] };
export function kyobo(day, slot, profile) {
  const h = SLOTS[slot];
  return Object.entries(KYOBO).map(([n, [area, dist, close]]) => ({ n, area, dist, close, p: byName[area] })).filter((r) => r.p && h < parseInt(r.close))
    .map((r) => { const opp = profile.gender === '여성' ? r.p.m : r.p.f; return { ...r, ...at(r.p, day, slot), opp, oppName: profile.gender === '여성' ? '남성' : '여성', young: +young(r.p).toFixed(1), ms: +(opp * young(r.p) / 100).toFixed(1) }; })
    .sort((a, b) => b.ms - a.ms).slice(0, 10).map((r, i) => ({ ...r, i: i + 1, name: '교보문고 ' + r.n, viewers: viewers(r.n),
      text: `${r.p.s} 일대 ${r.oppName} ${r.opp}%, 20 · 30대 ${r.young}%(최근 실측). 지점 안이 아니라 일대 기준이에요.` }));
}

// ---- 「무엇을 하고 싶나요」(5.2.5)
export const WANTS = ['맛집 탐방', '액티비티', '만남(급함)', '만남(여유)', '문화 생활', '상관없어요'];
export const Q1 = ['상관없어요', '적당히만', '꼴도 보기 싫어요'];
const WANT_RULE = {
  '맛집 탐방': { ok: (p) => !!p.rsb || !!shopData.places[p.n], key: (r) => foodShare(r.p) * 100 + r.solo * 0.3 },
  '액티비티': { ok: (p) => p.cat === '공원' || worthVisit(p), key: (r) => r.solo + (r.p.cat === '공원' ? 10 : 0) },
  '만남(급함)': { ok: () => true, key: (r, pf) => matchScore(r.p, pf), drop: (r) => r.lv === 1 },
  '만남(여유)': { ok: () => true, key: (r, pf) => matchScore(r.p, pf) * 2 + r.solo * 0.5 },
  '문화 생활': { ok: (p) => p.cat === '고궁·문화유산' || (cultureShare(p) >= 0.05 && worthVisit(p)) || /전시|공연|고궁|한옥|전통|돌담/.test(VIBE[p.n] || ''), key: (r) => r.solo + cultureShare(r.p) * 100 },
  '상관없어요': { ok: () => true, key: (r) => r.solo },
};
export const isMatchWant = (w) => w && w.startsWith('만남');
// 만남(급함)은 17시부터 밥 · 카페 대신 술집(포차 · 와인바 · 이자카야 · 요리주점)을 붙인다. 10대 프로필에는 붙이지 않는다.
const isPocha = (x) => x.kind === '포차';
const isBar = (x) => isPocha(x) || x.kind === '와인바' || ['바(BAR)', '와인', '술집', '요리주점', '이자카야'].includes(x.cat);
const barNight = (want, slot, profile) => want === '만남(급함)' && SLOTS[slot] >= 17 && profile.age !== '10대';
const hasPocha = (p) => (shopData.places[p.n] || []).some(isPocha);

// 추천 장소 카드(7.8) — 계산식이 고른다
export function hero(day, slot, profile, lastWant) {
  const ai = Math.max(0, AGES.indexOf(profile.age));
  // TECHNICAL.md 3.4: 솔로 쾌적에, 관심 활동(마지막 질문 2 의 답)이 맞으면 10점을 더해 가장 높은 곳
  const fit = (r) => !!(lastWant && lastWant !== '상관없어요' && WANT_RULE[lastWant] && WANT_RULE[lastWant].ok(r.p));
  const score = (r) => r.solo + (fit(r) ? 10 : 0);
  const all = places.filter((p) => isOpen(p, slot) && worthVisit(p)).map((p) => ({ p, ...at(p, day, slot) }));
  let cand = all.filter((r) => r.lv <= 2);
  if (!cand.length) cand = all;
  const r = cand.sort((a, b) => score(b) - score(a))[0];
  const v = verdict(r.p, day, slot);
  const vibe = vibeOf(r.p, slot);
  const reason = `${dayShort(day)} ${SLOTS[slot]}시에도 ${sayLv(r.lvName, r.src)}.${vibe ? ` 혼자서도 ${vibe} 즐기기 편한 곳이에요.` : ' 혼자 다니기 편한 곳이에요.'}`;
  return { ...r, v, reason, ageShare: r.p.a[ai], viewers: viewers(r.p.n) };
}

// ---- 가까운 장소(질문 3)
export function nearest(pos, day, slot, fixed) {
  let list;
  if (pos) list = places.filter((p) => isOpen(p, slot) && p !== fixed).map((p) => ({ p, km: km(pos, p) })).sort((a, b) => a.km - b.km);
  else list = places.filter((p) => isOpen(p, slot) && p !== fixed && worthVisit(p)).map((p) => ({ p, km: fixed ? km(fixed, p) : null, ...at(p, day, slot) })).sort((a, b) => b.solo - a.solo);
  if (fixed && !pos) list = places.filter((p) => isOpen(p, slot) && p !== fixed && sameBank(fixed, p)).map((p) => ({ p, km: km(fixed, p) })).sort((a, b) => a.km - b.km);
  const n = fixed ? 2 : 3;
  return [...(fixed ? [{ p: fixed, km: pos ? km(pos, fixed) : null, fixed: true }] : []), ...list.slice(0, n)].map((x) => ({ ...x, ...at(x.p, day, slot) }));
}
export const inSeoul = (pos) => pos && pos.lat > 37.41 && pos.lat < 37.72 && pos.lng > 126.76 && pos.lng < 127.19;

// ---- 후보 추리기(8.3)
export function candidates({ start, pos, day, slot, q1, want }, profile) {
  const k = K[q1], rule = WANT_RULE[want] || WANT_RULE['상관없어요'];
  const maxLv = [4, 3, 2][q1];
  const origin = start || (pos && inSeoul(pos) ? pos : null);
  const slots = [slot, slot + 1, slot + 2].filter((s) => s <= 5);
  const pocha = (p) => q1 === 0 && slots.slice(start ? 1 : 0).some((s) => barNight(want, s, profile)) && hasPocha(p); // 「상관없어요」일 때만
  const build = (radius, lvLimit) => places.filter((p) => p !== start && slots.some((s) => isOpen(p, s)) && rule.ok(p))
    .filter((p) => !origin || (km(origin, p) <= radius && (!start || sameBank(start, p))))
    .map((p) => ({ p, km: origin ? km(origin, p) : null, ...at(p, day, slot, k) }))
    .filter((r) => r.lv <= lvLimit && !(rule.drop && rule.drop(r) && !pocha(r.p)))
    .map((r) => ({ ...r, key: rule.key(r, profile) + (worthVisit(r.p) ? 15 : 0) - (r.km === null ? 0 : 6 * r.km) + (want === '맛집 탐방' && shopData.places[r.p.n] ? 40 : 0) + (pocha(r.p) ? 40 : 0) }))
    .sort((a, b) => b.key - a.key).slice(0, 8);
  let c = build(2.5, maxLv), widened = null;
  // TECHNICAL.md 3.4: 이후 코스는 2.5km 안. 다음 칸을 하나도 못 채울 때만 넓힌다.
  if (c.length < 2) { c = build(2.5, 4); widened = '혼잡도 조건 풂'; }
  if (c.length < 2) { c = build(5, 4); widened = '거리 5km · 혼잡도 조건 풂'; }
  return { list: c, widened, slots, k };
}

// ---- 계산식 코스(8.5). AI 없이 짠다. 문장은 문구 틀.
function todo(p, slot, want, shops) {
  const v = vibeOf(p, slot);
  const bar = want === '만남(급함)' && (shops || []).find((x) => x.bar);
  if (bar) return `${bar.kind} 한잔`;
  if (want === '맛집 탐방') return SLOTS[slot] >= 23 ? '야식 한 그릇' : SLOTS[slot] >= 20 ? '늦은 저녁 한 끼' : SLOTS[slot] >= 17 ? '저녁 한 끼' : SLOTS[slot] >= 14 ? '디저트와 커피' : '든든한 한 끼';
  if (v) return v;
  if (p.cat === '공원') return SLOTS[slot] >= 17 ? '밤 산책' : '산책';
  if (p.cat === '고궁·문화유산') return '천천히 둘러보기';
  if (p.rsb) return SLOTS[slot] >= 23 ? '늦은 카페나 야식' : SLOTS[slot] >= 17 ? '저녁 먹고 골목 구경' : '카페에서 쉬기';
  return '가볍게 둘러보기';
}
// 가게(5.2.8 · 5.6): 수집한 목록 안에서만 고른다. 지금 모은 곳은 시연 3곳(성수카페거리 · 뚝섬역 · 홍대 관광특구).
// 계산식 코스는 시간대에 맞는 업종을 평점순으로 1~2곳 붙인다(8.5). 고른 이유 한 줄은 문구 틀.
export const SHOP_SOURCE = shopData.source;
export const hasShops = (name) => !!shopData.places[name];
function pickShops(p, slot, want, used, profile) {
  const all = shopData.places[p.n];
  if (!all) return null;
  const h = SLOTS[slot];
  const meal = h === 11 || h === 17 || h === 20;
  const order = barNight(want, slot, profile) ? (h === 17 ? ['술', '밥'] : ['술', '술']) : want === '맛집 탐방' ? (meal ? ['밥', '카페'] : ['카페', '밥']) : meal ? ['밥', '카페'] : ['카페'];
  const out = [];
  for (const o of order) {
    if (o === '술') {
      const bars = all.filter((x) => !used.has(x.id) && isBar(x));
      const b = bars.find(isPocha) || bars.find((x) => x.kind === '와인바') || bars[0]; // 포차 → 와인바 → 나머지, 같은 종류끼리는 평점순
      if (!b) continue;
      used.add(b.id);
      const kind = isPocha(b) || b.kind === '와인바' ? b.kind : '술집';
      out.push({ id: b.id, name: b.name, kind, cat: b.cat, rating: b.rating, reviews: b.reviews, solo: b.solo, bar: true,
        why: b.tag === '헌팅포차 검색' ? `${h}시엔 헌팅포차 검색에 나오는 포차로` : kind === '와인바' ? `${h}시엔 바에 앉아 가볍게 한잔` : `${h}시엔 술 한잔 곁들이기` });
      continue;
    }
    const pool = all.filter((x) => !used.has(x.id) && (o === '카페' ? x.kind === '카페' : x.kind !== '카페' && x.kind !== '와인바' && x.kind !== '포차')); // 술집 계열은 한 끼 추천에서 뺀다
    const best = pool.find((x) => x.solo) && o === '밥' ? pool.filter((x) => x.solo)[0] : pool[0]; // 밥집은 혼밥 검색에 나온 곳을 먼저
    if (!best) continue;
    used.add(best.id);
    const why = o === '카페' ? (h >= 20 ? `${h}시엔 따뜻한 것 한 잔으로 마무리` : h === 14 ? '14시엔 디저트부터' : `${h}시엔 커피 한 잔부터`) : best.solo ? `${h}시 한 끼, 혼밥 검색에도 나오는 곳` : `${h}시 한 끼는 평점 높은 곳으로`;
    out.push({ id: best.id, name: best.name, kind: best.kind, cat: best.cat, rating: best.rating, reviews: best.reviews, solo: best.solo, why });
  }
  if (!out.length && order[0] === '술') return pickShops(p, slot, '상관없어요', used, profile); // 술집이 없는 동네는 밥 · 카페로
  return out.length ? out : null;
}
// AI 에게 주는 후보 설명: 만남(급함)이 저녁에 걸리면 포차 · 술집이 몇 곳인지 알려 준다. 고르는 것은 AI 다
export function candCat(p, want, slots, profile) {
  if (!slots.some((s) => barNight(want, s, profile))) return p.cat;
  const bars = (shopData.places[p.n] || []).filter(isBar), n = bars.filter(isPocha).length;
  return [p.cat, n && `포차 ${n}곳`, bars.length - n && `술집 ${bars.length - n}곳`].filter(Boolean).join(' · ');
}
// 「상관없어요」로 고른 만남(급함)은 무엇을 찾는지 풀어서 알려 준다(서버가 20자까지만 읽는다)
export const wantForAi = (want, q1, slots, profile) => (q1 === 0 && slots.some((s) => barNight(want, s, profile)) ? `${want}: 포차 · 술집 위주` : want);
// AI 가 고른 칸에도 같은 규칙으로 가게를 붙인다
export function shopsFor(stops, want, profile) {
  const used = new Set();
  return stops.map((s) => pickShops(byName[s.name], s.slot, want, used, profile));
}
// 공유 문구: 인스타에 그대로 올릴 수 있게 「첫 줄 + 코스 + 해시태그」. AI 코스도 같은 틀을 쓴다
const SHARE_HOOK = {
  '만남(급함)': '너 내 자기할래? 💘',
  '만남(여유)': '심심하면 이리와~ 👋',
  '맛집 탐방': '웨이팅을 왜 해~ 혼자는 웨이팅이 없어! 🍜',
  '액티비티': '커플 피하다 만 보 걸음 🏃',
  '문화 생활': '커플 피해서 교양 쌓는 중 🎨',
  '상관없어요': '약속 없는 게 아니라 대피 중 🎅',
};
export const shareText = (want, stops) => `${SHARE_HOOK[want] || SHARE_HOOK['상관없어요']}\n📍 ${stops.map((x) => `${x.h}시 ${x.short}`).join(' → ')}\n#솔로대피소`;
export function formulaCourse(ans, profile) {
  const { start, day, slot, q1, want, note } = ans;
  const cand = candidates(ans, profile);
  const k = cand.k;
  let n = cand.slots.length;
  if (note && /(두세|두어|한두|2~3|2-3|1~2|짧게|잠깐)\s*시간?/.test(note)) n = Math.min(n, 1);
  const used = new Set(), usedShop = new Set(), stops = [], reach = start ? 5 : 3.5;
  // 만남(급함) · 「상관없어요」로 저녁까지 이어지면 포차 동네는 저녁 칸에 남겨 두고, 낮 칸은 거기까지 갈 수 있는 곳만 고른다
  const pocha = q1 === 0 && barNight(want, slot + n - 1, profile) ? (cand.list.find((r) => hasPocha(r.p)) || {}).p : null;
  let prev = null;
  for (let i = 0; i < n; i++) {
    const s = cand.slots[i];
    let p = i === 0 && start ? start : null;
    if (!p) {
      const day = pocha && SLOTS[s] < 17;
      const c = cand.list.find((r) => !used.has(r.p.n) && isOpen(r.p, s) && !(day && (hasPocha(r.p) || km(r.p, pocha) > reach || !sameBank(r.p, pocha))) && (!prev || (km(prev, r.p) <= reach && sameBank(prev, r.p))));
      if (!c && day) continue; // 낮에 갈 곳이 없으면 저녁 칸으로
      if (!c) break;
      p = c.p;
    }
    used.add(p.n);
    const shops = pickShops(p, s, want, usedShop, profile);
    stops.push({ slot: s, h: SLOTS[s], name: p.n, short: p.s, todo: todo(p, s, want, shops), km: prev ? +km(prev, p).toFixed(1) : null, shops, ...at(p, day, s, k) });
    prev = p;
  }
  const first = byName[stops[0].name];
  const match = isMatchWant(want);
  const v = match ? verdictMatch(first, profile) : verdict(first, day, slot, k);
  const alts = alternatives(first, day, slot, k);
  const f = stops[0], may = f.src === 'obs' ? '이에요' : '로 보여요';
  const reason = match
    ? `${f.short}, 인연 점수 ${v.score}점으로 121곳 중 ${v.rank}위예요(최근 실측 기준).`
    : v.stage === 1 ? `${f.h}시 ${sayLv(f.lvName, f.src)}. 솔로 쾌적 ${v.solo}점이라 혼자 가도 편해요.`
    : v.stage === 2 ? `${f.h}시는 솔로 쾌적 ${v.solo}점, ${v.better.h}시로 옮기면 ${v.better.solo}점이에요.`
    : v.stage === 3 ? `${f.h}시 ${sayLv(f.lvName, f.src)}. 앞뒤 시간도 비슷해서 각오가 필요해요.`
    : `${f.h}시 ${sayLv(f.lvName, f.src)}. 커플 밀도 ${f.d}점이라 오늘은 다른 곳을 권해요.`;
  const tail = stops.length > 1 ? ` ${stops[1].h}시엔 ${stops.length > 2 ? `${stops[1].short}, ${stops[2].h}시엔 ${josa(stops[2].short, '으로/로')}` : josa(stops[1].short, '으로/로')} 옮겨요.` : '';
  const summary = (!match && v.stage >= 3 ? `${josa(f.short, '은/는')} 「${v.label}」 단계예요. 짧게 보고` : `${f.h}시 ${f.short}에서 ${josa(f.todo, '으로/로')} 시작하고`) + (tail ? tail.replace(/^ /, ' ') : ' 일찍 들어가요.');
  const share = shareText(want, stops);
  return { ai: false, id: Date.now().toString(36), day, slot, q1, want, startFixed: !!start, stops, verdict: { ...v, match }, reason, summary, share,
    alts: alts.map((a) => ({ name: a.p.n, short: a.p.s, km: +a.km.toFixed(1), lv: a.lv, lvName: a.lvName, srcLabel: a.srcLabel, d: a.d, solo: a.solo })),
    widened: cand.widened, candidates: cand.list.map((r) => r.p.n) };
}
// 결과 화면 근거 블록에 쓰는 첫 장소의 값
export function evidence(course, profile) {
  const p = byName[course.stops[0].name], k = K[course.q1];
  const ai = Math.max(0, AGES.indexOf(profile.age));
  return { p, me: at(p, course.day, course.slot, k), rank: densityRank(p, course.day, course.slot), chips: densityChips(p), slots: daySlots(p, course.day, k),
    age: profile.age, ageShare: p.a[ai], m: p.m, f: p.f, easy: easyEat(p), vol: course.day === 'today' ? p.v : null };
}

// ---- 검색(AN-2 ~ 4)
const ALIAS = { '성수': ['성수카페거리'], '홍대': ['홍대 관광특구', '홍대입구역(2호선)'], '코엑스': ['강남 MICE 관광특구'], '롯데타워': ['잠실롯데타워·석촌호수'], '석촌호수': ['잠실롯데타워·석촌호수'], '롯데월드': [], '경리단길': ['해방촌·경리단길'], '해방촌': ['해방촌·경리단길'], '정동길': ['덕수궁길·정동길'], '덕수궁': ['광화문·덕수궁', '덕수궁길·정동길'], '이대': ['신촌·이대역'], '신촌': ['신촌·이대역', '신촌 스타광장'], '한강': ['여의도한강공원', '뚝섬한강공원', '반포한강공원', '망원한강공원', '이촌한강공원'], '타임스퀘어': ['영등포 타임스퀘어'], '동대문': ['DDP(동대문디자인플라자)'], '로데오': ['압구정로데오거리'], '가로수': ['가로수길'], '종로': ['종로·청계 관광특구'], '청계천': ['종로·청계 관광특구'], '남산': ['남산공원'], '서울숲': ['서울숲공원'] };
const SIMILAR = { '롯데월드': ['잠실 관광특구', '잠실롯데타워·석촌호수', '잠실역'] };
const norm = (s) => s.replace(/[\s·()]/g, '').toLowerCase();
export function search(q) {
  const t = norm(q); if (!t) return { hits: [], similar: [] };
  const hits = []; const push = (n, alias) => { if (byName[n] && !hits.some((h) => h.p.n === n)) hits.push({ p: byName[n], alias }); };
  for (const a in ALIAS) if (norm(a).startsWith(t) || t.startsWith(norm(a))) ALIAS[a].forEach((n) => push(n, a));
  places.filter((p) => norm(p.n).includes(t)).sort((a, b) => norm(a.n).indexOf(t) - norm(b.n).indexOf(t)).forEach((p) => push(p.n));
  if (hits.length) return { hits: hits.slice(0, 8), similar: [] };
  let sim = SIMILAR[q.trim()];
  if (!sim) { const cs = new Set(t); sim = places.map((p) => ({ n: p.n, s: [...new Set(norm(p.n))].filter((c) => cs.has(c)).length })).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.n); }
  return { hits: [], similar: sim.map((n) => byName[n]).filter(Boolean) };
}

// ---- 사진
export const photoUrl = (name) => (photos[name] ? `/photos/${photos[name].f}` : null);
export const photoBlurry = (name) => photos[name] && photos[name].w < 600;
export const CAT_BG = { '공원': '#2F7D4F', '고궁·문화유산': '#8A5A2B', '관광특구': '#B3122A', '발달상권': '#7A2E8C', '인구밀집지역': '#3B4A6B' };
