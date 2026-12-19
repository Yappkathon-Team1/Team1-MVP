// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 문구 엔진: 장소 데이터 + 보는 사람(솔로/커플, 성별) + 날짜 · 시각 → 상황별 순위와 문구.
// DOM 을 건드리지 않는 순수 함수만 둔다.
const SLOTS = [8, 11, 14, 17, 20, 23];
const SIDX = [9, 12, 15, 18, 21, 24]; // 오늘 24시간 줄에서 각 시각의 자리
const LV = ['', '여유', '보통', '약간 붐빔', '붐빔'];
const TODAY = '20261219';
const DATES = ['today', '20261220', '20261221', '20261222', '20261223', '20261224', '20261225', '20261226', '20261227', '20261228', '20261229', '20261230', '20261231', '20270101'];
const DATE_TAG = { today: '오늘', '20261224': '이브', '20261225': '성탄절', '20261231': '연말', '20270101': '새해' };
const SRC = {
  obs: '실측 12/19 15:40',
  obsEv: '실측 12/18(금) 18~22시',
  fc: '서울시 예측',
  est: '가정',
  model: '추정 지수',
};
function dayInfo(day) {
  const k = day === 'today' ? TODAY : day;
  const dt = new Date(Number(k.slice(0, 4)), Number(k.slice(4, 6)) - 1, Number(k.slice(6, 8)));
  const wd = '일월화수목금토'[dt.getDay()];
  return { m: dt.getMonth() + 1, d: dt.getDate(), wd, tag: DATE_TAG[day] || '', label: `${dt.getMonth() + 1}월 ${dt.getDate()}일(${wd})` };
}

// 데이트 명소(직접 지정). 지수의 «명소 가중»에만 쓴다.
const SPOT = new Set(['명동 관광특구', '잠실롯데타워·석촌호수', '잠실 관광특구', '광화문광장', '종로·청계 관광특구', '여의도', 'DDP(동대문디자인플라자)', '홍대 관광특구', '홍대입구역(2호선)', '연남동', '성수카페거리', '익선동', '북촌한옥마을', '남산공원', '이태원 관광특구', '강남역', '강남 MICE 관광특구', '고속터미널역', '영등포 타임스퀘어', '압구정로데오거리', '가로수길', '청담동 명품거리', '인사동', '송리단길·호수단길', '해방촌·경리단길', '용리단길', '서촌', '신촌·이대역', '건대입구역', '합정역']);
// 분위기 한마디(직접 지정). 커플 추천 문구에 쓴다.
const VIBE = {
  '덕수궁길·정동길': '돌담길 산책', '서촌': '골목 산책', '북촌한옥마을': '한옥 골목 산책', '송현녹지광장': '도심 산책', '노들섬': '한강 산책',
  '서울숲공원': '숲길 산책', '남산공원': '타워 전망', '창덕궁·종묘': '고궁 산책', '경복궁': '고궁 산책',
  '국립중앙박물관·용산가족공원': '전시 관람', '서울식물원·마곡나루역': '온실 구경', '올림픽공원': '넓은 길 산책', '반포한강공원': '한강 산책',
  '여의도한강공원': '한강 산책', '뚝섬한강공원': '한강 산책', '북서울꿈의숲': '전망대 구경', 'DMC(디지털미디어시티)': '광장 산책',
  '용리단길': '골목 맛집 탐방', '해방촌·경리단길': '언덕 골목 산책', '송리단길·호수단길': '골목 카페 탐방', '혜화역': '소극장 공연',
  '서리풀공원·몽마르뜨공원': '언덕 산책', '홍제폭포': '폭포 앞 카페', '광화문·덕수궁': '고궁 산책', '인사동': '전통 골목 산책',
  '익선동': '한옥 골목 산책', '성수카페거리': '카페 탐방', '연남동': '골목 카페 탐방', '잠실롯데타워·석촌호수': '호수 산책', 'DDP(동대문디자인플라자)': '전시 구경',
  '어린이대공원': '한적한 산책', '망원한강공원': '한강 산책', '이촌한강공원': '한강 산책', '보라매공원': '호수 산책',
};
// 17시부터 바꿔 쓰는 분위기 한마디. null 이면 그 시각에는 추천하지 않는다.
const VIBE_NIGHT = {
  'DDP(동대문디자인플라자)': '야경 구경', '남산공원': '타워 야경', '홍제폭포': '폭포 야경', '노들섬': '한강 야경', '반포한강공원': '한강 야경 산책',
  '여의도한강공원': '한강 야경 산책', '뚝섬한강공원': '한강 야경 산책', '망원한강공원': '한강 야경 산책', '이촌한강공원': '한강 야경 산책',
  '잠실롯데타워·석촌호수': '호수 야경 산책', '덕수궁길·정동길': '돌담길 밤 산책', '서울숲공원': '숲길 밤 산책', '올림픽공원': '밤 산책',
  '성수카페거리': '골목 맛집 탐방', '연남동': '골목 맛집 탐방', '송리단길·호수단길': '골목 맛집 탐방', '인사동': '골목 밤 산책',
};
// 23시에는 문을 닫아 추천하지 않는 분위기
const VIBE_LATE_OFF = new Set(['혜화역', '인사동', 'DDP(동대문디자인플라자)']);
// 한강 남쪽에 있는 분위기 장소 · 명소. 직선거리로 강을 건너는 코스를 막는 데 쓴다(노들섬은 양쪽 다 됨).
const SOUTH = new Set(['잠실롯데타워·석촌호수', '잠실 관광특구', '여의도', '강남역', '강남 MICE 관광특구', '고속터미널역', '영등포 타임스퀘어', '압구정로데오거리', '가로수길', '청담동 명품거리', '송리단길·호수단길', '서울식물원·마곡나루역', '올림픽공원', '반포한강공원', '여의도한강공원', '서리풀공원·몽마르뜨공원', '보라매공원']);
const sameBank = (a, b) => a.n === '노들섬' || b.n === '노들섬' || SOUTH.has(a.n) === SOUTH.has(b.n);
// 해가 지면 추천하지 않는 곳(산 · 동물원 · 고궁 · 박물관 · 온실). 17시부터 뺀다.
const DAYTIME = new Set(['서울대공원', '어린이대공원', '청계산', '아차산', '응봉산', '경복궁', '창덕궁·종묘', '광화문·덕수궁', '국립중앙박물관·용산가족공원', '서울 암사동 유적', '서울식물원·마곡나루역', '북서울꿈의숲', '서리풀공원·몽마르뜨공원', '보라매공원']);

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const shortName = (n) => n.replace(/\(.*?\)/g, '').trim();

// 조사 고르기
function hasBatchim(word) {
  const w = word.replace(/[\s·)]+$/g, '');
  const ch = w[w.length - 1];
  const c = ch.charCodeAt(0);
  if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28 !== 0;
  if (/[0-9]/.test(ch)) return /[013678]/.test(ch);
  return /[lmnrLMNR]/.test(ch);
}
function josa(word, pair) {
  const [a, b] = pair.split('/');
  if (pair === '으로/로') {
    const w = word.replace(/[\s·)]+$/g, '');
    const c = w.charCodeAt(w.length - 1);
    if (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 === 8) return word + b; // ㄹ 받침
  }
  return word + (hasBatchim(word) ? a : b);
}
const ieyo = (w) => w + (hasBatchim(w) ? '이에요' : '예요');
const pick = (i, arr) => arr[i % arr.length];

function km(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function createEngine(places) {
  // 날짜별 공식 예측이 없는 곳: 오늘 같은 시각 예측 + (예측이 있는 24곳의 그 날짜 평균 차이)
  const withFc = places.filter((p) => p.fc);
  const DIFF = {};
  DATES.filter((d) => d !== 'today').forEach((d) => {
    DIFF[d] = SIDX.map((si, i) => withFc.reduce((s, p) => s + (p.fc[d][i] - p.l[si]), 0) / withFc.length);
  });

  function level(p, ctx) {
    const i = ctx.slot;
    if (ctx.day === 'today') return { v: p.l[SIDX[i]], src: i <= 1 ? 'obs' : 'fc' };
    if (p.fc) return { v: p.fc[ctx.day][i], src: 'fc' };
    if (p.est) return { v: p.est[ctx.day][i], src: 'est' }; // 데이터 서버 추정: 2023~2025년 12월 생활인구 기반
    return { v: clamp(Math.round(p.l[SIDX[i]] + DIFF[ctx.day][i]), 1, 4), src: 'est' };
  }

  const young = (p) => p.a[1] + p.a[2]; // 20 · 30대
  const over40 = (p) => p.a[3] + p.a[4] + p.a[5];
  const visit = (p) => 100 - p.res;
  // 금요일 저녁 결제액: [전체, 일식/중식/양식, 제과/커피/패스트푸드, 스포츠/문화/레저] (천 원)
  const dateShare = (p) => (p.ev && p.ev[0] >= 2000 ? clamp((p.ev[1] + p.ev[2] + p.ev[3]) / p.ev[0], 0, 1) : null);
  const dineShare = (p) => (p.ev && p.ev[0] >= 2000 ? clamp(p.ev[1] / p.ev[0], 0, 1) : null);

  const range = (f) => { const v = places.map(f); return [Math.min(...v), Math.max(...v)]; };
  const [yMin, yMax] = range(young);
  const [vMin, vMax] = range(visit);
  // TECHNICAL.md 3.2: 조건 값은 121곳의 최솟값 0 · 최댓값 1 로 변환. 결제 값이 없는 곳은 그 조건을 뺀다.
  const dated = places.map(dateShare).filter((v) => v !== null);
  const dMin = Math.min(...dated), dMax = Math.max(...dated);
  const gap = (p) => Math.abs(p.m - p.f);
  const gMax = Math.max(...places.map(gap));
  const WEIGHT = { young: 30, spot: 25, date: 20, visit: 15, bal: 10 };

  places.forEach((p) => {
    const parts = {
      young: (young(p) - yMin) / (yMax - yMin),
      spot: SPOT.has(p.n) ? 1 : 0, // 데이트 명소 30곳이면 1, 아니면 0
      date: dateShare(p) === null ? null : (dateShare(p) - dMin) / (dMax - dMin || 1),
      visit: (visit(p) - vMin) / (vMax - vMin),
      bal: 1 - gap(p) / (gMax || 1), // 남녀 비율이 50 대 50 에 가까울수록 1
    };
    let sum = 0, w = 0;
    for (const k in WEIGHT) if (parts[k] !== null) { sum += WEIGHT[k] * parts[k]; w += WEIGHT[k]; }
    p.parts = parts;
    p.mix = Math.round((sum / w) * 100);
    p.mixRaw = (sum / w) * 100;
    p.partScore = Object.fromEntries(Object.keys(WEIGHT).map((k) => [k, parts[k] === null ? null : +(WEIGHT[k] * parts[k] * 100 / w).toFixed(1)]));
    p.s = shortName(p.n);
  });
  const sortedMix = places.map((p) => p.mix).sort((a, b) => a - b);
  places.forEach((p) => { p.mixPct = Math.round((sortedMix.filter((m) => m <= p.mix).length / places.length) * 100); });

  const density = (p, lv) => Math.min(100, Math.round(p.mixRaw * (0.4 + 0.2 * lv)));

  const chipLv = (l, h) => ({ k: h + '시', v: LV[l.v], src: l.src, lv: l.v });
  const chipYoung = (p) => ({ k: '20·30대', v: young(p).toFixed(0) + '%', src: 'obs' });
  const chipDen = (d) => ({ k: '커플 밀집', v: d + '점', src: 'model' });
  const chipDate = (p) => (dateShare(p) === null ? null : { k: '데이트 업종 결제', v: Math.round(dateShare(p) * 100) + '%', src: 'obsEv' });

  // 한 날짜 · 시각의 순위와 문구 전부를 만든다.
  function run(view) {
    const ctx = { day: view.day, slot: view.slot };
    const h = SLOTS[view.slot];
    const dark = h >= 17;
    const dayName = dayInfo(view.day).label;
    const open = (p) => !(dark && DAYTIME.has(p.n)) && !(h >= 23 && (p.cat === '공원' || p.cat === '고궁·문화유산' || VIBE_LATE_OFF.has(p.n))) && !(h >= 20 && p.n.includes('시장'));
    const vibe = (p) => (dark && VIBE_NIGHT[p.n]) || VIBE[p.n];
    const rows = places.map((p) => { const l = level(p, ctx); return { p, l, d: density(p, l.v) }; });
    const byName = new Map(rows.map((r) => [r.p.n, r]));
    const dayLv = (p) => SLOTS.map((_, i) => level(p, { day: view.day, slot: i }));
    const out = {};
    const card = (r, text, chips, extra) => ({ place: r.p.n, text, chips: chips.filter(Boolean), lv: r.l, d: r.d, ...extra });

    // ── 솔로 ──
    out.s_alert = rows.filter((r) => r.d >= 62 && r.l.v >= 3).sort((a, b) => b.d - a.d).map((r, i) =>
      card(r, pick(i, [
        `${josa(r.p.s, '은/는')} ${h}시 커플 밀집 ${r.d}점. 솔로가 정면 돌파하기엔 눈이 시린 구역이에요.`,
        `${r.p.s}에 가면 둘씩 걷는 사람들 사이를 혼자 가로질러야 해요. 커플 밀집 ${r.d}점.`,
        `${h}시의 ${josa(r.p.s, '은/는')} 커플 밀집 ${r.d}점. 약속 장소라면 한 정거장 옮기는 걸 권해요.`,
      ]), [chipDen(r.d), chipLv(r.l, h), chipYoung(r.p), chipDate(r.p)]));

    out.s_shelter = rows.filter((r) => open(r.p) && r.d <= 30 && r.l.v <= 2 && (VIBE[r.p.n] || r.p.cat === '공원' || r.p.cat === '고궁·문화유산' || r.p.n.includes('시장')))
      .sort((a, b) => (VIBE[b.p.n] ? 1 : 0) - (VIBE[a.p.n] ? 1 : 0) || a.d - b.d).map((r, i) =>
        card(r, pick(i, [
          `${josa(r.p.s, '은/는')} 커플 청정 구역. 커플 밀집 ${r.d}점이라 혼자 걸어도 시선이 편해요.`,
          `${r.p.s}에서는 손잡은 사람보다 혼자 걷는 사람이 더 자연스러워요. 커플 밀집 ${r.d}점.`,
          `혼자만의 ${h}시를 보내기엔 ${josa(r.p.s, '이/가')} 좋아요. 혼잡도 ${LV[r.l.v]}, 커플 밀집 ${r.d}점.`,
        ]), [chipDen(r.d), chipLv(r.l, h), chipYoung(r.p)]));

    const want = view.gender; // 'm' | 'f' | 'x'
    out.s_match = rows.filter((r) => {
      if (r.l.v < 2) return false;
      const gap = r.p.f - r.p.m;
      if (want === 'm') return young(r.p) >= 38 && gap >= 5;
      if (want === 'f') return young(r.p) >= 38 && gap <= -5;
      return young(r.p) >= 42 && Math.abs(gap) <= 6;
    }).sort((a, b) => (want === 'x' ? young(b.p) - young(a.p) : Math.abs(b.p.f - b.p.m) * young(b.p) - Math.abs(a.p.f - a.p.m) * young(a.p))).map((r, i) => {
      const gap = Math.abs(r.p.f - r.p.m).toFixed(0), mm = Math.round(r.p.m), y = young(r.p).toFixed(0);
      const tail = want === 'm' ? `여성이 남성보다 ${gap}%p 많아요.` : want === 'f' ? `남성이 여성보다 ${gap}%p 많아요.` : `남녀도 ${mm} 대 ${100 - mm}, 고르게 섞여 있어요.`;
      return card(r, pick(i, [
        `${r.p.s}에서는 연애를 시작하기에 더할 나위 없어요. 20·30대가 ${y}%, ${tail}`,
        `솔로 탈출을 노린다면 ${r.p.s}. 20·30대가 ${y}%이고 ${tail}`,
      ]), [chipYoung(r.p), { k: '남 : 여', v: `${mm} : ${100 - mm}`, src: 'obs' }, chipLv(r.l, h)]);
    });

    out.s_young = rows.filter((r) => r.p.a[1] >= 26 && r.l.v >= 2).sort((a, b) => b.p.a[1] - a.p.a[1]).map((r, i) =>
      card(r, pick(i, [
        `${josa(r.p.s, '은/는')} 영크크의 성지. 지나가는 사람 ${r.p.a[1].toFixed(0)}%가 20대예요.`,
        `${r.p.s}에서는 열 명 중 ${Math.round(r.p.a[1] / 10)}명이 20대. 영크크 농도가 서울에서 손꼽히게 짙어요.`,
      ]), [{ k: '20대', v: r.p.a[1].toFixed(0) + '%', src: 'obs' }, chipLv(r.l, h)]));

    out.s_old = rows.filter((r) => open(r.p) && over40(r.p) >= 62 && r.l.v <= 2).sort((a, b) => over40(b.p) - over40(a.p)).map((r, i) =>
      card(r, pick(i, [
        `${josa(r.p.s, '은/는')} 늙크크 안전지대. 40대 이상이 ${over40(r.p).toFixed(0)}%라 커플 구경할 일이 드물어요.`,
        `${josa(r.p.s, '은/는')} 40대 이상이 ${over40(r.p).toFixed(0)}%. 유행을 몰라도 눈치 볼 사람이 없는 평화 지대예요.`,
      ]), [{ k: '40대 이상', v: over40(r.p).toFixed(0) + '%', src: 'obs' }, chipLv(r.l, h)]));

    out.s_eat = rows.filter((r) => {
      if (!r.p.rsb || r.l.v > 2) return false;
      const tot = r.p.rsb.reduce((s, x) => s + x[1], 0);
      return tot >= 30 && dineShare(r.p) !== null && dineShare(r.p) <= 0.15;
    }).map((r) => {
      const tot = r.p.rsb.reduce((s, x) => s + x[1], 0);
      const easy = r.p.rsb.filter((x) => ['편의점', '제과/커피/패스트푸드', '기타요식', '한식'].includes(x[0])).reduce((s, x) => s + x[1], 0);
      return { r, share: easy / tot };
    }).filter((x) => x.share >= 0.55).sort((a, b) => b.share - a.share).map(({ r, share }) =>
      card(r, `${josa(r.p.s, '은/는')} 한식·분식·카페·편의점 결제가 ${Math.round(share * 100)}%. 2인 코스 메뉴판을 마주칠 일이 적어요.`,
        [{ k: '혼밥 쉬운 업종 결제', v: Math.round(share * 100) + '%', src: 'obs' }, { k: '일식·중식·양식 결제', v: Math.round(dineShare(r.p) * 100) + '%', src: 'obsEv' }, chipLv(r.l, h)]));

    // ── 커플 ──
    const calm = rows.filter((r) => open(r.p) && VIBE[r.p.n] && r.l.v <= 2 && r.d <= 45).sort((a, b) => a.l.v - b.l.v || b.p.mix - a.p.mix);
    // 다음 장소: 2.5km 안에서 혼잡도 보통 이하인 분위기 장소 · 명소. 이미 쓴 짝(뒤집힌 짝 포함)은 다시 쓰지 않는다.
    const stops = rows.filter((r) => open(r.p) && (VIBE[r.p.n] || SPOT.has(r.p.n)) && r.l.v <= 2);
    const usedPair = new Set();
    const withNext = calm.map((r) => {
      const next = stops.filter((o) => o !== r && km(r.p, o.p) <= 2.5 && sameBank(r.p, o.p) && !usedPair.has([r.p.n, o.p.n].sort().join('|'))).sort((a, b) => km(r.p, a.p) - km(r.p, b.p))[0];
      if (next) usedPair.add([r.p.n, next.p.n].sort().join('|'));
      return { r, next };
    });
    out.c_hidden = withNext.filter((x) => x.next).concat(withNext.filter((x) => !x.next)).map(({ r, next }, i) => {
      const v = vibe(r.p);
      const text = next ? pick(i, [
        `${josa(r.p.s, '은/는')} ${h}시에 ${LV[r.l.v]}. ${josa(v, '을/를')} 즐기고 ${josa(next.p.s, '으로/로')} 넘어가요.`,
        `조용한 ${v} 어때요? ${r.p.s}에서 시작해 ${next.p.s}까지 ${km(r.p, next.p).toFixed(1)}km, 둘 다 붐비지 않아요.`,
        `${josa(r.p.s, '은/는')} 줄 설 일 없는 ${h}시. ${v} 뒤엔 ${km(r.p, next.p).toFixed(1)}km 거리의 ${josa(next.p.s, '이/가')} 기다려요.`,
      ]) : pick(i, [
        `${josa(r.p.s, '은/는')} ${h}시에 ${LV[r.l.v]}. ${josa(v, '을/를')} 즐기기 좋은데 커플 밀집은 ${r.d}점뿐이에요.`,
        `조용한 ${v} 어때요? ${josa(r.p.s, '은/는')} ${h}시 혼잡도 ${LV[r.l.v]}, 커플 밀집 ${r.d}점이에요.`,
      ]);
      return card(r, text, [chipLv(r.l, h), chipDen(r.d)], next ? { next: next.p.n, nextKm: km(r.p, next.p), nextLv: next.l } : {});
    });

    out.c_golden = rows.filter((r) => SPOT.has(r.p.n) || VIBE[r.p.n]).map((r) => {
      const lv = dayLv(r.p);
      let peak = 1; lv.forEach((l, i) => { if (i >= 1 && l.v > lv[peak].v) peak = i; });
      if (lv[peak].v < 3) return null;
      const cand = [4, 3, 2, 1].filter((i) => i !== peak && lv[i].v <= 2 && lv[peak].v - lv[i].v >= 2 && !(SLOTS[i] >= 17 && DAYTIME.has(r.p.n)));
      if (!cand.length) return null;
      return { r, lv, peak, best: cand[0] };
    }).filter(Boolean).sort((a, b) => b.lv[b.peak].v - a.lv[a.peak].v || b.r.p.mix - a.r.p.mix).map(({ r, lv, peak, best }, i) =>
      card(r, pick(i, [
        `${josa(r.p.s, '은/는')} ${SLOTS[best]}시가 골든타임. ${SLOTS[peak]}시엔 ${LV[lv[peak].v]}이지만 ${SLOTS[best]}시엔 ${ieyo(LV[lv[best].v])}.`,
        `${r.p.s}에 갈 거라면 ${SLOTS[best]}시로. ${SLOTS[peak]}시보다 혼잡도가 ${lv[peak].v - lv[best].v}단계 낮아요.`,
      ]), [chipLv(lv[peak], SLOTS[peak]), chipLv(lv[best], SLOTS[best])], { strip: lv, lv: lv[best] }));

    out.c_planb = rows.filter((r) => SPOT.has(r.p.n) && r.l.v >= 3).map((r) => {
      const alt = rows.filter((o) => o !== r && open(o.p) && o.l.v <= 2 && (VIBE[o.p.n] || SPOT.has(o.p.n)) && km(r.p, o.p) <= 3.5 && sameBank(r.p, o.p))
        .sort((a, b) => km(r.p, a.p) - km(r.p, b.p))[0];
      return alt ? { r, alt, dist: km(r.p, alt.p) } : null;
    }).filter(Boolean).sort((a, b) => b.r.l.v - a.r.l.v || b.r.d - a.r.d).map(({ r, alt, dist }, i) =>
      card(r, pick(i, [
        `${josa(r.p.s, '이/가')} ${LV[r.l.v]}이면 ${josa(alt.p.s, '으로/로')}. 직선거리 ${dist.toFixed(1)}km, ${h}시 혼잡도는 ${ieyo(LV[alt.l.v])}.`,
        `${r.p.s} 대신 ${josa(alt.p.s, '은/는')} 어때요? ${dist.toFixed(1)}km 거리인데 ${h}시 혼잡도는 ${ieyo(LV[alt.l.v])}.`,
      ]), [chipLv(r.l, h), { k: alt.p.s, v: LV[alt.l.v], src: alt.l.src, lv: alt.l.v }], { alt: alt.p.n }));

    out.c_drain = rows.filter((r) => r.l.v === 4).sort((a, b) => b.d - a.d).map((r, i) => {
      const ppl = view.day === 'today' ? ` 예상 인구 ${r.p.v[SIDX[view.slot]].toLocaleString('ko-KR')}명.` : '';
      return card(r, pick(i, [
        `${josa(r.p.s, '은/는')} ${h}시 붐빔.${ppl} 데이트가 체력 훈련이 되는 구간이에요.`,
        `${h}시의 ${josa(r.p.s, '은/는')} 붐빔.${ppl} 사진 한 장 찍으려면 줄부터 서야 해요.`,
      ]), [chipLv(r.l, h), chipDen(r.d)]);
    });

    out.c_noresv = rows.filter((r) => dineShare(r.p) !== null && dineShare(r.p) >= 0.01 && dineShare(r.p) <= 0.15 && r.p.ev[0] >= 3000 && r.l.v <= 2 && r.p.cat !== '공원')
      .sort((a, b) => dineShare(a.p) - dineShare(b.p)).map((r) =>
        card(r, `${josa(r.p.s, '은/는')} 저녁 결제에서 일식·중식·양식 비중이 ${Math.round(dineShare(r.p) * 100)}%뿐. 예약 없이 편하게 들어갈 밥집이 많은 동네예요.`,
          [{ k: '일식·중식·양식 결제', v: Math.round(dineShare(r.p) * 100) + '%', src: 'obsEv' }, chipLv(r.l, h)]));

    out.c_holy = rows.filter((r) => SPOT.has(r.p.n) && r.p.mix >= 60 && r.d >= 55).sort((a, b) => b.d - a.d).map((r, i) =>
      card(r, pick(i, [
        `${josa(r.p.s, '은/는')} 커플 밀집 ${r.d}점짜리 성지. 분위기는 확실하고 ${h}시 혼잡도는 ${LV[r.l.v]}, 알고 가면 덜 지쳐요.`,
        `${josa(r.p.s, '은/는')} 분위기 하나는 확실한 곳. 커플 밀집 ${r.d}점, ${h}시 혼잡도는 ${ieyo(LV[r.l.v])}.`,
      ]), [chipDen(r.d), chipLv(r.l, h), chipDate(r.p)]));

    // ── 공통 ──
    out.g_surprise = view.day === 'today' ? [] : rows.filter((r) => SPOT.has(r.p.n) && r.p.fc).map((r) => ({ r, lv: dayLv(r.p) }))
      .map((x) => ({ ...x, mx: Math.max(...x.lv.map((l) => l.v)) })).filter((x) => x.mx <= 2).sort((a, b) => a.mx - b.mx || b.r.p.mix - a.r.p.mix).map(({ r, lv, mx }, i) => {
        const word = mx === 1 ? '여유' : '보통 이하';
        return card(r, pick(i, [
          `${josa(r.p.s, '은/는')} ${dayName} 종일 ${word} 예측. 다들 피하는 사이에 비어 버린 곳이에요.`,
          `눈치게임 승리. ${josa(r.p.s, '은/는')} ${dayName} 내내 ${word}로 예측돼요.`,
        ]), [{ k: '종일 최고', v: LV[mx], src: 'fc', lv: mx }, chipDen(r.d)], { strip: lv });
      });

    const stat = {
      alert: out.s_alert.length,
      calm: rows.filter((r) => open(r.p) && (SPOT.has(r.p.n) || VIBE[r.p.n]) && r.l.v === 1).length,
      fc: rows.filter((r) => r.l.src === 'fc').length,
      est: rows.filter((r) => r.l.src === 'est').length,
      obs: rows.filter((r) => r.l.src === 'obs').length,
    };
    return { rows, byName, cards: out, stat, h, dayLv, dayName };
  }

  return { run, level, density, DIFF, WEIGHT, young, over40, visit, dateShare, dineShare };
}

// 상황 목록: 누구에게, 어떤 상황에서, 어떤 조건이면, 어떤 틀의 문구를 보여 주는가. chart = 순위판 제목.
const SCENARIOS = [
  { id: 'c_hidden', who: 'couple', chart: '조용한 데이트 코스', name: '숨은 명당', when: '분위기는 내고 싶은데 사람에 치이기 싫을 때', rule: '분위기 장소 중 혼잡도 보통 이하이고 커플 밀집 45점 이하. 산 · 고궁 · 박물관은 17시부터 제외. 2.5km 안의 혼잡도 보통 이하 장소를 이어 코스로 묶고, 코스가 되는 곳을 위에 둠', tpl: '○○은 △시에 여유. 한옥 골목 산책을 즐기고 ◇◇로 넘어가요.', pain: '조용한 곳 · 시간대 정보 없음', n: 28, kind: '예측 + 추정 지수' },
  { id: 'c_golden', who: 'couple', chart: '명소별 골든타임', name: '골든타임', when: '꼭 가고 싶은 명소가 있는데 언제 가야 할지 모를 때', rule: '하루 중 약간 붐빔 이상인 시각이 있고, 그보다 2단계 낮은 시각이 있음', tpl: '○○은 △시가 골든타임. ▽시엔 붐빔이지만 △시엔 여유예요.', pain: '인파 · 긴 줄에 기 빨림', n: 28, kind: '예측' },
  { id: 'c_planb', who: 'couple', chart: '붐빌 때 플랜 B', name: '플랜 B', when: '도착해 보니 이미 붐빌 때', rule: '명소가 약간 붐빔 이상이면 3.5km 안의 보통 이하 장소를 짝지음', tpl: '○○이 붐빔이면 ◇◇로. 직선거리 □km, △시 혼잡도는 여유예요.', pain: '코스 · 동선 막막', n: 38, kind: '예측' },
  { id: 'c_drain', who: 'couple', chart: '기 빨림 경보', name: '기 빨림 경보', when: '사람 많은 곳이 힘든 사람과 데이트할 때', rule: '그 시각 혼잡도가 붐빔', tpl: '○○은 △시 붐빔. 데이트가 체력 훈련이 되는 구간이에요.', pain: '인파 · 긴 줄에 기 빨림', n: 28, kind: '예측' },
  { id: 'c_noresv', who: 'couple', chart: '예약 없이 밥 먹을 동네', name: '예약 전쟁 우회', when: '식당 예약을 못 잡았을 때', rule: '금요일 저녁 결제에서 일식 · 중식 · 양식 비중 15% 이하(저녁 결제 300만 원 미만은 제외), 혼잡도 보통 이하', tpl: '○○은 저녁 결제에서 일식·중식·양식 비중이 □%뿐. 예약 없이 편하게 들어갈 밥집이 많은 동네예요.', pain: '예약 마감 · 강제 고가 코스', n: 50, kind: '실측(가설)' },
  { id: 'c_holy', who: 'couple', chart: '각오하고 가는 성지', name: '각오하고 가는 성지', when: '그래도 분위기 한가운데로 가고 싶을 때', rule: '데이트 명소 중 커플 비중 지수 60 이상이고 그 시각 커플 밀집 55점 이상', tpl: '○○은 커플 밀집 □점짜리 성지. 분위기는 확실하고 △시 혼잡도는 보통, 알고 가면 덜 지쳐요.', pain: '집콕으로 후퇴', n: 9, kind: '추정 지수' },
  { id: 's_alert', who: 'solo', chart: '커플 주의보', name: '커플 주의보', when: '나가려는데 어디가 커플 천지인지 모를 때', rule: '커플 밀집 62점 이상이고 혼잡도가 약간 붐빔 이상', tpl: '○○은 △시 커플 밀집 □점. 솔로가 정면 돌파하기엔 눈이 시린 구역이에요.', pain: '커플 속 소외감', n: 27, kind: '추정 지수' },
  { id: 's_shelter', who: 'solo', chart: '솔로 대피소', name: '솔로 대피소', when: '혼자 바람 쐬고 싶은데 갈 곳이 막막할 때', rule: '커플 밀집 30점 이하, 혼잡도 보통 이하인 공원 · 고궁 · 시장 · 산책 장소. 산 · 고궁 · 박물관은 17시부터 제외', tpl: '○○은 커플 청정 구역. 커플 밀집 □점이라 혼자 걸어도 시선이 편해요.', pain: '혼자 어디 갈지 모르겠음', n: 27, kind: '추정 지수' },
  { id: 's_match', who: 'solo', chart: '인연 명당', name: '인연 명당', when: '솔로 탈출을 노리는데 성비를 알 수 없을 때', rule: '20·30대 38% 이상, 보는 사람의 이성이 5%p 이상 많고, 혼잡도 보통 이상', tpl: '○○에서는 연애를 시작하기에 더할 나위 없어요. 20·30대가 □%, 여성이 남성보다 △%p 많아요.', pain: '솔크 탈출 · 성비 불확실', n: 31, kind: '실측' },
  { id: 's_young', who: 'solo', chart: '영크크의 성지', name: '영크크의 성지', when: '친구와 공유하고 싶은 재미 한 줄이 필요할 때', rule: '20대 26% 이상이고 혼잡도 보통 이상', tpl: '○○은 영크크의 성지. 지나가는 사람 □%가 20대예요.', pain: '바이럴용', n: null, kind: '실측' },
  { id: 's_old', who: 'solo', chart: '늙크크 안전지대', name: '늙크크 안전지대', when: '커플도 인파도 다 싫을 때', rule: '40대 이상 62% 이상이고 혼잡도 보통 이하', tpl: '○○은 늙크크 안전지대. 40대 이상이 □%라 커플 구경할 일이 드물어요.', pain: '바이럴용', n: null, kind: '실측' },
  { id: 's_eat', who: 'solo', chart: '혼밥 눈치 제로', name: '혼밥 눈치 제로', when: '혼자 밥 먹을 곳이 걱정될 때', rule: '한식 · 분식 · 카페 · 편의점 결제 55% 이상, 저녁 일식 · 중식 · 양식 결제 15% 이하(결제 30건 미만은 제외)', tpl: '○○은 한식·분식·카페·편의점 결제가 □%. 2인 코스 메뉴판을 마주칠 일이 적어요.', pain: '혼밥 거절 · 예약 실패', n: 11, kind: '실측(가설)' },
  { id: 'g_surprise', who: 'both', chart: '의외로 한산한 명소', name: '눈치게임 승리', when: '다들 피해서 오히려 비는 곳을 찾을 때', rule: '데이트 명소인데 그날 공식 예측의 최고 혼잡도가 보통 이하(공식 예측이 있는 24곳만)', tpl: '○○은 12월 25일(금) 종일 여유 예측. 다들 피하는 사이에 비어 버린 곳이에요.', pain: '덜 붐비는 곳이 어딘지 확실한 정보 없음', n: 28, kind: '서울시 예측' },
];

export { createEngine, SLOTS, SIDX, LV, DATES, SRC, SPOT, VIBE, VIBE_NIGHT, VIBE_LATE_OFF, DAYTIME, SOUTH, sameBank, josa, ieyo, shortName, dayInfo, km, TODAY, SCENARIOS };
