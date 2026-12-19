// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 결과(PRD 5.2.4): 코스 + 근거 블록. 값은 모두 계산식(calc.js)이고, 문장은 AI 문장이거나 문구 틀이다.
import { useEffect, useMemo, useState } from 'react';
import { useStore, set, nav, home } from '@/lib/store/solo';
import { toast } from '@/components/common/kit';
import { evidence, dayLabel, Q1, SNAPSHOT, isMatchWant, SHOP_SOURCE, sayLv, AGES } from '@/lib/solo/calc';
import { Screen, TopBar, Santa, Bubble, Btn, Cong, Heart, Mark, Icon, Photo, Tape, Stamp, lvBg, lvText, cx } from '@/components/common/kit';

const KIND_N = (shops) => Object.entries(shops.reduce((m, k) => ({ ...m, [k.kind]: (m[k.kind] || 0) + 1 }), {})).map(([k, n]) => `${k} ${n}곳`).join(' · ');

function Block({ title, tag, children, className, id }) {
  return (<section aria-labelledby={id} className={cx('card p-4 flex flex-col gap-3', className)}>
    <div className="flex items-center justify-between gap-2"><h2 id={id} className="font-head text-[21px] leading-none"><span className="hl">{title}</span></h2>{tag}</div>
    {children}
  </section>);
}

export default function Result({ id }) {
  const { courses, profile, paid } = useStore();
  const course = courses.find((c) => c.id === id);
  useEffect(() => { if (!course) home(); }, [course]);
  const ev = useMemo(() => (course ? evidence(course, profile) : null), [course, profile]);
  const [ageOpen, setAgeOpen] = useState(false);
  if (!course || !ev) return null;

  const v = course.verdict, first = course.stops[0], match = !!v.match;
  const soft = (src) => (src === 'obs' ? '이에요' : '로 보여요');
  const pose = match ? (v.stage === 1 ? 14 : 5) : [0, 10, 11, 12, 13][v.stage];
  const who = `${profile.age} · ${profile.gender === '밝히지 않음' ? '성별 안 밝힘' : profile.gender} 기준`;

  const redo = (place, slot) => {
    if (course.redone) return;
    set({ draft: { place, pick: place, day: course.day, slot, q1: course.q1, want: course.want, note: '', pos: null } });
    nav('loading', { redo: true, fromId: course.id });
  };
  const redoNote = course.redone ? '다시 짜기는 코스 하나에 한 번이에요' : '다시 짜기는 무료 횟수에 들어가지 않아요(코스 하나에 한 번)';
  const copy = async () => {
    try { await navigator.clipboard.writeText(course.share); toast('복사했어요'); } catch { toast('복사하지 못했어요'); }
  };

  const B = {
    course: (<Block key="course" id="b-course" title="오늘의 코스" tag={course.ai ? <Mark>AI 추천</Mark> : <Mark>계산식 코스</Mark>}>
      <p className="font-jua text-[17px] leading-snug">{course.summary}</p>
      <p className="text-[11px] text-sub -mt-1">{course.ai ? <>장소와 순서는 AI 추천, 문장은 <Mark>AI 문장</Mark> · 혼잡도와 점수는 계산 값</> : '계산식으로 짠 코스예요. 문장은 문구 틀이에요.'}</p>
      <ol className="flex flex-col gap-2.5">
        {course.stops.map((s, i) => (<li key={s.slot}>
          {s.km != null && <div className="text-[11px] text-sub pl-[64px] pb-1.5">↓ 앞 장소에서 직선 {s.km}km</div>}
          <div className="flex gap-3 items-stretch">
            <div className="w-[52px] shrink-0 flex flex-col items-center pt-1"><span className="font-head text-[22px] leading-none text-red">{s.h}시</span><span className="text-[10px] text-sub mt-1">{i + 1}번째</span></div>
            <div className="flex-1 min-w-0 rounded-[12px] border-[1.5px] border-ink overflow-hidden bg-paper flex">
              <Photo name={s.name} className="w-[76px] shrink-0" />
              <div className="flex-1 min-w-0 p-2.5 flex flex-col gap-1">
                <div className="flex items-center gap-1"><b className="text-[15px] font-extrabold truncate flex-1">{s.short}</b><Heart name={s.name} size={28} /></div>
                <p className="text-[13px] leading-snug">{s.todo}</p>
                <div className="flex items-center gap-2 flex-wrap"><Cong lv={s.lv} src={s.srcLabel} /><span className="text-[11px] text-sub">커플 밀도 <b className="text-ink">{s.d}</b></span></div>
              </div>
            </div>
          </div></li>))}
      </ol>
      {course.widened && <p className="text-[11px] text-sub">가까운 후보가 모자라 조건을 넓혔어요({course.widened}).</p>}
    </Block>),

    time: v.better && (<Block key="time" id="b-time" title="시작 시간 제안">
      <div className="flex items-center gap-3"><Santa n={11} size={76} className="shrink-0" />
        <p className="flex-1 text-sm leading-snug"><b className="font-head text-[18px]">{v.better.h}시에 나가면 더 한산해요.</b><br />솔로 쾌적 {v.solo}점 → {v.better.solo}점{first.src === 'obs' ? '' : '으로 보여요'}.</p></div>
      <Btn kind="yel" small className="w-full" disabled={!!course.redone} onClick={() => redo(first.name, v.better.slot)}><Icon name="refresh" size={18} />{v.better.h}시로 다시 짜기</Btn>
      <p className="text-[11px] text-sub">{redoNote}</p>
    </Block>),

    shops: (<Block key="shops" id="b-shops" title="코스 안의 가게" tag={<span className="font-head text-xs bg-ink text-yel rounded px-1.5 py-0.5">{paid ? '열림 · 시연용' : '유료'}</span>}>
      <div className="flex items-center gap-3"><Santa n={paid ? 19 : 18} size={72} className="shrink-0" />
        <p className="flex-1 text-[13px] leading-snug text-sub">{paid ? '시연용으로 열린 모습이에요. 실제 결제는 없었어요.' : '업종과 곳 수까지는 보여요. 가게 이름과 고른 이유는 결제하면 열려요.'}</p></div>
      <ul className="flex flex-col gap-2">
        {course.stops.map((s) => (<li key={s.slot} className="rounded-[12px] border-[1.5px] border-ink bg-paper p-2.5">
          <div className="text-xs text-sub mb-1">{s.h}시 · {s.short}</div>
          {!s.shops ? <p className="text-[13px]">이 장소는 아직 모은 가게가 없어요</p> : (<>
            <p className="text-[13px] font-bold">{KIND_N(s.shops)}</p>
            <div className="mt-1.5 flex flex-col gap-1.5">
              {s.shops.map((k) => (<div key={k.id} className="flex items-center gap-2 min-h-11 px-2.5 py-1.5 rounded-lg bg-white border border-ink/30">
                <span className="text-[11px] font-bold border border-ink rounded px-1 shrink-0">{k.kind}</span>
                {paid
                  ? <span className="flex-1 min-w-0"><b className="block text-sm truncate">{k.name}</b><span className="block text-[11px] text-sub">네이버 별점 {k.rating} · 리뷰 {k.reviews.toLocaleString()}건{k.solo ? ' · 혼밥 검색에 나옴' : ''}</span><span className="block text-[12px] mt-0.5">{k.why} {course.ai ? <Mark>AI 문장</Mark> : <Mark>문구 틀</Mark>}</span></span>
                  : <span className="flex-1 text-[13px] select-none blur-[5px]" aria-hidden="true">가게 이름 가림 · 고른 이유 가림</span>}
                {!paid && <><span className="sr-only">가게 이름은 잠겨 있어요</span><Icon name="lock" size={16} /></>}
              </div>))}
            </div></>)}
        </li>))}
      </ul>
      {paid && <p className="text-[10px] text-sub leading-snug">{SHOP_SOURCE}. 「혼밥 검색에 나옴」은 1인석이 있다는 뜻이 아니에요.</p>}
      {!paid && <Btn small className="w-full" onClick={() => nav('paywall', { from: 'result' })}><Icon name="lock" size={18} />가게 이름 열기</Btn>}
    </Block>),

    verdict: (<Block key="verdict" id="b-verdict" title="한 줄 판정" tag={<Mark>문구 틀</Mark>}>
      <div className="flex items-center gap-3">
        <Santa n={pose} size={96} className="shrink-0 bob" />
        <div className="flex-1 min-w-0 flex flex-col gap-2 items-start">
          <Stamp lv={match ? (v.stage === 1 ? 1 : 3) : v.stage} size={22}>{v.label}</Stamp>
          {match
            ? <p className="text-xs text-sub">인연 점수 <b className="font-head text-[22px] text-red align-middle">{v.score}</b> · 121곳 중 {v.rank}위</p>
            : <p className="text-xs text-sub">솔로 쾌적 <b className="font-head text-[22px] text-red align-middle">{v.solo}</b> / 100 · 커플 {Q1[course.q1]} 기준</p>}
        </div>
      </div>
      <Bubble tail="none" className="text-[15px]">{course.reason}</Bubble>
      <p className="text-[11px] text-sub">{first.short} · {first.h}시 기준. 단계와 점수는 계산식이 냈어요.{match && ' 만남 판정의 문턱은 임시 기준이에요.'}</p>
    </Block>),

    density: (<Block key="density" id="b-density" title="커플 밀도" tag={<Mark>추정</Mark>}>
      <div className="flex items-end gap-3"><b className="font-head text-[44px] leading-none text-red">{ev.me.d}</b><span className="text-sm pb-1">점 · 서울 121곳 중 <b>{ev.rank}위</b></span></div>
      <div className="h-3 rounded-full bg-ink/10 border border-ink overflow-hidden" role="img" aria-label={`커플 밀도 ${ev.me.d}점`}><div className="h-full bg-red" style={{ width: ev.me.d + '%' }} /></div>
      <div className="flex gap-1.5 flex-wrap">{ev.chips.map((c) => <span key={c} className="text-[11px] font-bold bg-yel border border-ink rounded px-2 py-0.5">{c}</span>)}</div>
      <p className="text-[11px] text-sub">실제 커플 수가 아니라, 커플이 모일 조건이 얼마나 갖춰졌는지를 나타내는 점수예요.</p>
    </Block>),

    crowd: (<Block key="crowd" id="b-crowd" title="기 빨림 경보" tag={<Mark>{ev.me.srcLabel}</Mark>}>
      <div className="flex items-center gap-3">
        {ev.me.lv >= 3 && <Santa n={13} size={72} className="shrink-0" />}
        <p className="flex-1 text-sm leading-snug">{first.h}시 {first.short}, <b className={cx('font-head text-[22px]', lvText(ev.me.lv))}>{ev.me.lvName}</b>{sayLv(ev.me.lvName, ev.me.src).slice(ev.me.lvName.length)}.</p>
      </div>
      <div className="flex gap-1" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i key={i} className={cx('flex-1 h-2.5 rounded-sm border border-ink', i <= ev.me.lv ? lvBg(ev.me.lv) : 'bg-white')} />)}</div>
      <p className="text-[11px] text-sub">여유 → 보통 → 약간 붐빔 → 붐빔 4단계예요.{course.day !== 'today' && ' 다른 날은 예상 인원 범위가 없어 단계만 보여요.'}</p>
    </Block>),

    slots: (<Block key="slots" id="b-slots" title="덜 붐비는 시간">
      <div className="flex items-end gap-1.5 h-[120px]" role="list">
        {ev.slots.map((s) => (<div key={s.slot} role="listitem" aria-label={`${s.h}시 ${s.open ? s.lvName + ' ' + s.srcLabel : '이용 어려움'}`} className="flex-1 h-full flex flex-col items-center justify-end gap-1">
          <span className={cx('text-[10px] font-bold whitespace-nowrap', s.open ? lvText(s.lv) : 'text-sub')}>{s.open ? s.lvName : '닫힘'}</span>
          <div className={cx('w-full rounded-t-md border-ink', s.slot === course.slot ? 'border-2' : 'border', s.open ? lvBg(s.lv) : 'bg-ink/10 border-dashed')} style={{ height: s.open ? 14 + s.lv * 16 : 14 }} />
          <span className={cx('text-xs px-1 rounded', s.slot === course.slot ? 'bg-ink text-white font-bold' : 'text-sub')}>{s.h}시</span>
        </div>))}
      </div>
      <p className="text-[11px] text-sub">{dayLabel(course.day)} · 값 종류 {[...new Set(ev.slots.filter((s) => s.open).map((s) => s.srcLabel))].join(' · ')} · 검은 칸이 고른 시간이에요.</p>
    </Block>),

    peer: (<Block key="peer" id="b-peer" title="내 또래 · 성비" tag={<Mark>실측</Mark>}>
      <div className="flex items-end gap-3"><b className="font-head text-[36px] leading-none text-red">{ev.ageShare}%</b><span className="text-sm pb-0.5">가 {ev.age}예요</span></div>
      <div className="flex h-7 rounded-md border-[1.5px] border-ink overflow-hidden text-[11px] font-bold" role="img" aria-label={`남성 ${ev.m}% 여성 ${ev.f}%`}>
        <div className="bg-ink text-white grid place-items-center" style={{ width: ev.m + '%' }}>남 {ev.m}%</div>
        <div className="bg-red text-white grid place-items-center flex-1">여 {ev.f}%</div>
      </div>
      <button type="button" className="self-start text-[13px] font-bold underline underline-offset-2 press" aria-expanded={ageOpen} aria-controls="age-dist" onClick={() => setAgeOpen((o) => !o)}>{ageOpen ? '접기' : '자세히 · 연령대 전체 보기'}</button>
      {ageOpen && (() => {
        const top = Math.max(...ev.p.a);
        return (<ul id="age-dist" className="flex flex-col gap-1.5 fade" aria-label="연령대별 비율">{AGES.map((a, i) => {
          const me = a === ev.age, val = ev.p.a[i];
          return (<li key={a} className="flex items-center gap-2 text-[12px]">
            <span className={cx('w-[64px] shrink-0', me ? 'font-extrabold' : 'text-sub')}>{a}{me ? ' · 나' : ''}</span>
            <div className="flex-1 h-3.5 rounded-sm border border-ink bg-white overflow-hidden"><div className={cx('h-full', me ? 'bg-red' : 'bg-ink/35')} style={{ width: (val / top) * 100 + '%' }} /></div>
            <b className={cx('w-[44px] text-right', me && 'text-red')}>{val}%</b>
          </li>);
        })}</ul>);
      })()}
      <p className="text-[11px] text-sub">최근 실측 기준 · {SNAPSHOT}. 성비와 연령은 예측값이 없어서, 고른 날의 저녁 구성과 다를 수 있어요.</p>
    </Block>),

    eat: (<Block key="eat" id="b-eat" title="혼밥 용이도" tag={ev.easy && <Mark>실측</Mark>}>
      <div className="flex items-center gap-3"><Santa n={16} size={76} className="shrink-0" />
        {ev.easy
          ? <div className="flex-1"><b className={cx('font-head text-[26px] leading-none', ev.easy.grade === '쉬움' ? 'text-ok' : ev.easy.grade === '보통' ? 'text-warn' : 'text-bad')}>{ev.easy.grade}</b>
            <p className="text-[13px] mt-1 leading-snug">한식 · 분식 · 카페 · 편의점 결제가 {ev.easy.share}%예요.{ev.easy.down && ` 다만 금요일 저녁 결제의 ${ev.easy.dine}%가 일식 · 중식 · 양식이라 한 단계 낮췄어요.`}</p></div>
          : <p className="flex-1 text-sm leading-snug">이 장소는 결제 데이터가 없어요.{(ev.p.cat === '공원' || ev.p.cat === '고궁·문화유산') && ` ${ev.p.cat === '공원' ? '공원' : '고궁 · 문화유산'}이라 주변 식당가를 따로 봐야 해요.`}</p>}
      </div>
      {ev.easy && <p className="text-[11px] text-sub">신한카드 내국인 결제 상위 업종 기준이에요. 전체 결제가 아니에요.</p>}
    </Block>),

    alts: (<Block key="alts" id="b-alts" title="대신 여기" tag={<Mark>추정</Mark>}>
      {course.alts.length ? (<>
        <div className="flex items-center gap-3"><Santa n={15} size={72} className="shrink-0" /><p className="flex-1 text-[13px] text-sub leading-snug">같은 날 {first.h}시에 더 한산하고 커플 밀도가 낮을 것으로 보이는 가까운 곳이에요.</p></div>
        <ul className="flex flex-col gap-2">{course.alts.map((a) => (<li key={a.name} className="rounded-[12px] border-[1.5px] border-ink bg-paper overflow-hidden flex">
          <Photo name={a.name} className="w-[76px] shrink-0" />
          <div className="flex-1 min-w-0 p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center gap-2 flex-wrap"><b className="text-[15px] font-extrabold">{a.short}</b><span className="text-[11px] text-sub">직선 {a.km}km</span></div>
            <div className="flex items-center gap-2 flex-wrap"><Cong lv={a.lv} src={a.srcLabel} /><span className="text-[11px] text-sub">커플 밀도 <b className="text-ink">{a.d}</b> (여기 {first.d})</span></div>
            <Btn kind="white" small className="self-start !h-8 !text-[13px]" disabled={!!course.redone} onClick={() => redo(a.name, course.slot)}><Icon name="refresh" size={15} />이 장소로 다시 짜기</Btn>
          </div></li>))}</ul>
        <p className="text-[11px] text-sub">{redoNote}</p>
      </>) : (<div className="flex items-center gap-3"><Santa n={5} size={72} className="shrink-0" /><p className="flex-1 text-sm leading-snug">근처에 더 나은 곳이 없어요.{v.better ? ` 대신 ${v.better.h}시로 시간을 옮겨 보세요.` : ' 덜 붐비는 시간을 참고해 주세요.'}</p></div>)}
    </Block>),

    share: (<Block key="share" id="b-share" title="공유용 한 줄" tag={course.ai ? <Mark>AI 문장</Mark> : <Mark>문구 틀</Mark>}>
      <div className="flex items-center gap-3"><Santa n={22} size={72} className="shrink-0" /><Bubble tail="l" className="flex-1 text-[15px]">{course.share}</Bubble></div>
      <Btn kind="ink" small className="w-full" onClick={copy}><Icon name="copy" size={18} />복사하기</Btn>
    </Block>),

    basis: (<Block key="basis" id="b-basis" title="근거">
      <div className="flex items-start gap-3"><Santa n={9} size={64} className="shrink-0" />
        <dl className="flex-1 text-xs leading-relaxed grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
          <dt><Mark>실측</Mark></dt><dd>서울시가 낸 값 · {SNAPSHOT} 기준</dd>
          <dt><Mark>예측</Mark></dt><dd>서울시가 낸 혼잡도 예측값</dd>
          <dt><Mark>추정</Mark></dt><dd>우리가 계산한 값(점수 · 예측이 없는 곳의 혼잡도)</dd>
          <dt><Mark>AI 추천</Mark></dt><dd>후보 안에서 AI가 고른 장소 · 순서{!course.ai && ' — 이 코스에는 없어요'}</dd>
          <dt><Mark>AI 문장</Mark></dt><dd>계산이 끝난 값을 받아 AI가 쓴 문장{!course.ai && ' — 이 코스에는 없어요'}</dd>
        </dl></div>
      <p className="text-[11px] text-sub">커플 밀도는 실제 커플 수가 아니에요. 공공 데이터에는 누가 커플인지에 대한 값이 없어요. 예측과 추정은 달라질 수 있어요.</p>
    </Block>),
  };

  // 블록 순서(CR-8 · 5.2.5)
  const UP = { '맛집 탐방': ['eat', 'shops'], '액티비티': ['crowd', 'slots'], '만남(급함)': ['peer'], '만남(여유)': ['peer', 'density'], '문화 생활': ['density', 'crowd'], '상관없어요': ['density'] }[course.want] || [];
  const avoid = !match && v.stage === 4;
  const base = ['time', 'shops', 'verdict', 'density', 'crowd', 'slots', 'peer', 'eat', 'alts', 'share']; // 근거 카드는 뺐다(12-19)
  const head = avoid ? ['verdict', 'alts', 'course'] : ['course'];
  const order = [...head, ...UP.filter((k) => !head.includes(k)), ...base.filter((k) => !head.includes(k) && !UP.includes(k))];

  return (<Screen>
    <div className="bg-red pb-5">
      <TopBar title="코스 결과" light left="close" onLeft={home} right={<span className="font-head text-xs bg-yel ink rounded px-1.5 py-0.5 rotate-3">{isMatchWant(course.want) ? '인연 모드' : '솔로 전용'}</span>} />
      <div className="px-5 text-white">
        <p className="font-do text-[22px] leading-tight">{dayLabel(course.day)} {first.h}시 출발</p>
        <div className="mt-2 flex gap-1.5 flex-wrap text-[12px] font-bold">
          {[who, course.want, '커플 ' + Q1[course.q1]].map((t) => <span key={t} className="bg-white/15 border border-white/50 rounded-full px-2.5 py-1">{t}</span>)}
        </div>
      </div>
    </div>
    <Tape className="-rotate-1 scale-x-105 -mt-2">{avoid ? '오늘은 피하세요 · 대피 경로 안내' : '솔로 대피 경로 안내 · SOLO ONLY'}</Tape>
    <main className="px-5 py-5 flex flex-col gap-4 pb-10">
      {order.map((k) => B[k]).filter(Boolean)}
      <Btn kind="white" onClick={home}>홈으로</Btn>
    </main>
  </Screen>);
}
