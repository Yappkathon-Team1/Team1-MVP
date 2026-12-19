// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 질문 4개(PRD 5.2.2). 한 화면에 하나씩. 선택지 · 입력 칸은 일반 요소다(4.2).
import { useEffect, useMemo, useState } from 'react';
import { useStore, nav, home, setDraft } from '@/lib/store/solo';
import { byName, SLOTS, DAYS, dayLabel, nearest, inSeoul, Q1, WANTS } from '@/lib/solo/calc';
import { Screen, TopBar, SantaSays, Btn, Chip, Option, Cong, Icon, cx } from '@/components/common/kit';
import { FreeCount } from '@/features/search/Search';

const Q1_SUB = ['붐벼도, 커플이 많아도 괜찮아요', '너무 많지만 않으면 돼요', '한 쌍도 마주치고 싶지 않아요'];
const TITLE = ['', '커플, 얼마나 견딜 수 있으신가요?', '무엇을 하고 싶나요?', '언제 어디로 갈까요?', '추가로 알려 주실 것이 있나요?'];
const SANTA = [0, 8, 7, 6, 22];
const MAXLEN = 200;
const NOTE_EX = '내향적이에요. 오래 걷는 건 힘들어요. 두세 시간만 있다 올 거예요.';

// 달력(일반 요소): 2026년 12월 + 1월 1일. 고를 수 있는 날은 DAYS 범위뿐이다(Q3-1).
const DAY_TAG = { '20261224': '이브', '20261225': '성탄절', '20261231': '연말', '20270101': '새해' };
const CELLS = (() => {
  const out = [null, null]; // 2026-12-01 은 화요일
  for (let d = 1; d <= 31; d++) out.push({ d, key: d === 19 ? 'today' : '202612' + String(d).padStart(2, '0') });
  out.push({ d: 1, key: '20270101', next: true }, { d: 2, key: '20270102', next: true });
  return out;
})();
function Calendar({ day, onPick }) {
  return (<div className="card p-3" role="group" aria-label="날짜 고르기">
    <div className="flex items-center justify-between mb-2"><b className="font-head text-[18px]">2026년 12월</b><span className="text-[11px] text-sub">오늘(12월 19일)부터 1월 1일까지</span></div>
    <div className="grid grid-cols-7 text-center text-[11px] font-bold text-sub mb-1">{'일월화수목금토'.split('').map((w, i) => <span key={w} className={cx(i === 0 && 'text-red', i === 6 && 'text-[#2B5FD9]')}>{w}</span>)}</div>
    <div className="grid grid-cols-7 gap-y-1">
      {CELLS.map((c, i) => {
        if (!c) return <span key={i} />;
        const ok = DAYS.includes(c.key), on = day === c.key, wd = i % 7, tag = c.key === 'today' ? '오늘' : DAY_TAG[c.key];
        return (<button key={c.key} disabled={!ok} aria-pressed={on} aria-label={`${c.next ? 1 : 12}월 ${c.d}일${tag ? ' ' + tag : ''}`} onClick={() => onPick(c.key)}
          className={cx('h-11 mx-auto w-10 rounded-[10px] flex flex-col items-center justify-center leading-none', on ? 'bg-red text-white ink hard-sm' : ok ? 'bg-white border border-ink/20' : 'opacity-30',
            !on && ok && wd === 0 && 'text-red', !on && ok && wd === 6 && 'text-[#2B5FD9]')}>
          <span className="text-sm font-extrabold">{c.next ? `1/${c.d}` : c.d}</span>
          {tag && <span className={cx('text-[9px] font-bold mt-0.5', on ? 'text-yel' : 'text-red')}>{tag}</span>}
        </button>);
      })}
    </div>
  </div>);
}

function Step3({ draft }) {
  const [geo, setGeo] = useState(draft.pos ? 'ok' : 'asking');
  useEffect(() => {
    if (draft.pos) return;
    if (!navigator.geolocation) { setGeo('fail'); return; }
    let live = true;
    navigator.geolocation.getCurrentPosition(
      (r) => { if (!live) return; const pos = { lat: r.coords.latitude, lng: r.coords.longitude }; if (inSeoul(pos)) { setDraft({ pos }); setGeo('ok'); } else setGeo('out'); },
      () => live && setGeo('fail'), { timeout: 6000, maximumAge: 60000 });
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const fixed = draft.place ? byName[draft.place] : null;
  const optsFor = (day, slot) => nearest(draft.pos, day, slot, fixed);
  const opts = useMemo(() => optsFor(draft.day, draft.slot), [draft.pos, draft.day, draft.slot, draft.place]); // eslint-disable-line react-hooks/exhaustive-deps
  // 날짜 · 시간대를 바꿔 보기가 달라지면, 고른 곳이 보기에서 빠졌을 때 선택을 푼다
  const change = (patch) => {
    const next = optsFor(patch.day || draft.day, patch.slot ?? draft.slot);
    const keep = draft.pick === null || next.some((o) => o.p.n === draft.pick);
    setDraft({ ...patch, ...(keep ? {} : { pick: next.some((o) => o.fixed) ? next.find((o) => o.fixed).p.n : undefined }) });
  };
  return (<div className="flex flex-col gap-5">
    <section className="flex flex-col gap-2"><h2 className="font-head text-[18px]">날짜 <span className="font-sans text-xs font-bold text-sub ml-1">{dayLabel(draft.day)}</span></h2><Calendar day={draft.day} onPick={(k) => change({ day: k })} /></section>
    <section className="flex flex-col gap-2"><h2 className="font-head text-[18px]">나가는 시간 <span className="font-sans text-xs font-bold text-sub ml-1">그 뒤 시간대는 코스로 짜 드려요</span></h2>
      <div className="flex gap-2 flex-wrap" role="group" aria-label="나가는 시간대">{SLOTS.map((h, s) => <Chip key={h} on={draft.slot === s} onClick={() => change({ slot: s })}>{h}시</Chip>)}</div></section>
    <section className="flex flex-col gap-2"><h2 className="font-head text-[18px]">장소</h2>
      <p className="text-xs text-sub flex gap-1.5" aria-live="polite"><Icon name="pin" size={15} className="shrink-0 mt-px" />
        <span>{geo === 'asking' ? '가까운 곳 3곳을 보여 드리려고 물어요. 거리 계산에만 쓰고 저장하지 않아요.'
          : geo === 'ok' ? '지금 계신 곳에서 가까운 순이에요. 위치는 거리 계산에만 쓰고 저장하지 않아요.'
          : geo === 'out' ? '서울 밖에 계셔서 솔로 쾌적 점수가 높은 곳을 보여 드려요.'
          : '위치를 못 받아서 솔로 쾌적 점수가 높은 곳을 보여 드려요.'}{fixed && geo !== 'ok' && geo !== 'asking' ? ' 고른 곳 근처 2곳도 함께예요.' : ''}</span></p>
      <div className="flex flex-col gap-2.5" role="group" aria-label="장소 보기">
        {opts.map((o) => (<Option key={o.p.n} on={draft.pick === o.p.n} onClick={() => setDraft({ pick: o.p.n })}
          sub={<span className="inline-flex items-center gap-2 flex-wrap"><span className={cx('inline-flex bg-white rounded px-1', draft.pick === o.p.n ? '' : 'border border-ink/15')}><Cong lv={o.lv} src={o.srcLabel} /></span>
            <span>{o.fixed ? '고른 곳' : ''}{o.fixed && o.km != null ? ' · ' : ''}{o.km != null ? `${o.km.toFixed(1)}km` : ''}</span></span>}>{o.p.s}</Option>))}
        <Option on={draft.pick === null} onClick={() => setDraft({ pick: null })} sub="첫 장소까지 맡길게요">못 정했어요</Option>
      </div></section>
  </div>);
}

export default function Questions({ step = 1 }) {
  const { draft, profile } = useStore();
  const [note, setNote] = useState(draft ? draft.note || '' : '');
  useEffect(() => { if (!draft) home(); }, [draft]);
  if (!draft) return null;

  const ready = step === 1 ? draft.q1 != null : step === 2 ? !!draft.want : step === 3 ? draft.pick !== undefined : true;
  const next = () => nav('q', { step: step + 1 });
  const go = (text) => { setDraft({ note: text.slice(0, MAXLEN) }); nav('loading'); };

  return (<Screen>
    <TopBar title="코스 추천" right={<span className="font-bun text-[15px] text-red" aria-label={`질문 ${step} / 4`}>{step}/4</span>} />
    <div className="px-5 flex gap-1.5" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i key={i} className={cx('h-2 flex-1 rounded-full border-[1.5px] border-ink', i <= step ? 'bg-red' : 'bg-white')} />)}</div>
    <div className="px-5 pt-3 pb-32 flex flex-col gap-4 flex-1">
      <div className="flex items-center justify-between gap-2"><p className="text-xs text-sub">{profile.age} · {profile.gender} 기준</p>{step === 1 && <FreeCount />}</div>
      <SantaSays n={SANTA[step]}><h1 className="font-jua text-[19px] leading-snug font-normal">{TITLE[step]}</h1></SantaSays>

      {step === 1 && <div className="flex flex-col gap-3" role="group" aria-label={TITLE[1]}>{Q1.map((t, i) => <Option key={t} on={draft.q1 === i} sub={Q1_SUB[i]} onClick={() => setDraft({ q1: i })}>{t}</Option>)}</div>}

      {step === 2 && <div className="grid grid-cols-2 gap-3" role="group" aria-label={TITLE[2]}>{WANTS.map((w) => (
        <button key={w} aria-pressed={draft.want === w} onClick={() => setDraft({ want: w })}
          className={cx('ink rounded-[14px] h-[84px] px-2 font-head text-[19px] leading-tight press', draft.want === w ? 'bg-red text-white hard' : 'bg-white hard-sm')}>{w}</button>))}</div>}

      {step === 3 && <Step3 draft={draft} />}

      {step === 4 && (<div className="flex flex-col gap-2">
        <label htmlFor="note" className="sr-only">{TITLE[4]}</label>
        <textarea id="note" value={note} maxLength={MAXLEN} rows={5} onChange={(e) => setNote(e.target.value.slice(0, MAXLEN))} placeholder={NOTE_EX}
          className="w-full bg-white ink hard-sm rounded-[14px] p-3.5 text-[15px] leading-relaxed outline-none resize-none placeholder:text-sub/60" />
        <div className="flex items-start justify-between gap-3 text-xs text-sub"><span>쓴 내용은 코스를 짜는 AI에 전달돼요. 비워 둬도 돼요.</span><span className="shrink-0 font-bold" aria-label={`${note.length}자 / ${MAXLEN}자`}>{note.length}/{MAXLEN}</span></div>
      </div>)}
    </div>

    <div className="fixed-in bottom-0 px-5 pt-3 pb-5 bg-gradient-to-t from-cream via-cream to-cream/0">
      {step < 4 ? <Btn onClick={next} disabled={!ready}>다음</Btn>
        : <div className="flex gap-2.5"><Btn kind="white" className="!w-[38%]" onClick={() => go('')}>건너뛰기</Btn><Btn className="flex-1" onClick={() => go(note)}>코스 받기</Btn></div>}
    </div>
  </Screen>);
}
