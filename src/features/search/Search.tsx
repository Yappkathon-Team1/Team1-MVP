// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 검색 화면(PRD 5.2.1 AN-1 ~ 10). 입력 칸 · 목록은 일반 요소다(4.2).
import { useMemo, useState } from 'react';
import { useStore, nav, back, startCourse, FREE } from '@/lib/store/solo';
import { search, byName, at, dayLabel, SLOTS } from '@/lib/solo/calc';
import { Screen, TopBar, Santa, Bubble, Cong, Heart, Icon, cx } from '@/components/common/kit';

export function FreeCount({ className }) {
  const { used, paid } = useStore();
  return <p className={cx('text-xs font-bold text-sub', className)}>{paid ? '코스 무제한(시연용)' : `무료 코스 ${FREE}회 중 ${Math.min(used, FREE)}회 사용`}</p>;
}

function PlaceRow({ p, alias, day, slot, onPick, heart }) {
  const v = at(p, day, slot);
  return (<li>
    <div role="button" tabIndex={0} onClick={onPick} onKeyDown={(e) => e.key === 'Enter' && onPick()} className="bg-white border-[1.5px] border-ink rounded-[14px] pl-3.5 pr-1.5 py-2.5 flex items-center gap-2 press cursor-pointer">
      <Icon name="pin" size={18} className="text-red shrink-0" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap"><b className="text-[15px] font-extrabold">{p.s}</b><Cong lv={v.lv} src={v.srcLabel} /></div>
        <p className="text-xs text-sub mt-0.5">{alias ? `'${alias}' → ${p.s} · ` : ''}{p.cat}</p>
      </div>
      {heart ? <Heart name={p.n} /> : <Icon name="chevR" size={18} className="text-sub mr-2 shrink-0" />}
    </div></li>);
}

export default function Search() {
  const { likes, courses, day, slot } = useStore();
  const [q, setQ] = useState('');
  const typed = q.trim();
  const res = useMemo(() => search(typed), [typed]);
  const liked = likes.map((n) => byName[n]).filter(Boolean);

  return (<Screen>
    <TopBar left="close" title="장소 검색" />
    <div className="px-5 pb-10 flex flex-col gap-4">
      <div className="flex items-end gap-2">
        <label htmlFor="place-q" className="flex-1 font-head text-[26px] leading-tight">어디를 가고<br />싶으신가요?</label>
        <Santa n={4} size={92} className="shrink-0 -mb-1" />
      </div>
      <div>
        <div className="h-[52px] bg-white ink hard-sm rounded-[14px] flex items-center gap-2 px-3.5">
          <Icon name="search" className="text-sub shrink-0" />
          <input id="place-q" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="예: 성수, 홍대, 코엑스" autoComplete="off" enterKeyHint="search"
            className="flex-1 min-w-0 bg-transparent outline-none text-[17px] font-bold placeholder:font-medium placeholder:text-sub/60" />
          {q && <button aria-label="지우기" onClick={() => setQ('')} className="w-8 h-8 grid place-items-center text-sub"><Icon name="close" size={18} /></button>}
        </div>
        <div className="flex items-center justify-between mt-2">
          <FreeCount />
          <span className="text-[11px] text-sub">서울 121곳 안에서 골라요</span>
        </div>
      </div>

      <button onClick={() => startCourse(null)} className="bg-yel ink hard-sm press rounded-[14px] px-4 py-3 flex items-center gap-2 text-left">
        <span className="flex-1"><span className="block font-head text-[18px] leading-tight">아직 못 정했어요</span><span className="block text-xs mt-0.5">장소까지 맡길게요. 질문에서 고를 수도 있어요.</span></span>
        <Icon name="arrowR" />
      </button>

      {!typed && (<>
        <section aria-label="찜한 장소" className="flex flex-col gap-2">
          <h2 className="font-head text-[18px]">찜한 장소</h2>
          {liked.length ? <ul className="flex flex-col gap-2">{liked.map((p) => <PlaceRow key={p.n} p={p} day={day} slot={slot} heart onPick={() => startCourse(p.n)} />)}</ul>
            : <p className="text-sm text-sub">아직 찜한 곳이 없어요. 순위에서 하트를 눌러 보세요.</p>}
        </section>
        <section aria-label="전에 받은 코스" className="flex flex-col gap-2">
          <h2 className="font-head text-[18px]">전에 받은 코스</h2>
          {courses.length ? <ul className="flex flex-col gap-2">{courses.map((c) => (<li key={c.id}>
            <button onClick={() => nav('result', { id: c.id })} className="w-full text-left bg-white border-[1.5px] border-ink rounded-[14px] px-3.5 py-2.5 flex items-center gap-2 press">
              <Icon name="clock" size={18} className="text-sub shrink-0" />
              <span className="flex-1 min-w-0"><b className="block text-[15px] font-extrabold truncate">{c.stops.map((s) => s.short).join(' → ')}</b>
                <span className="block text-xs text-sub mt-0.5">{dayLabel(c.day)} · {SLOTS[c.slot]}시 · 다시 열어도 횟수는 그대로예요</span></span>
              <Icon name="chevR" size={18} className="text-sub shrink-0" />
            </button></li>))}</ul>
            : <p className="text-sm text-sub">받은 코스가 아직 없어요.</p>}
        </section>
      </>)}

      {typed && res.hits.length > 0 && (<section aria-label="검색 결과" aria-live="polite">
        <ul className="flex flex-col gap-2">{res.hits.map((h) => <PlaceRow key={h.p.n} p={h.p} alias={h.alias} day={day} slot={slot} onPick={() => startCourse(h.p.n)} />)}</ul>
      </section>)}

      {typed && !res.hits.length && (<section aria-label="검색 결과 없음" aria-live="polite" className="flex flex-col gap-3">
        <div className="flex items-center gap-3"><Santa n={5} size={96} className="shrink-0" />
          <Bubble tail="l" className="flex-1">아직 코스를 짤 수 없는 곳이에요<span className="block font-sans text-xs text-sub mt-1">무료 횟수는 줄지 않아요. 이름이 비슷한 곳은 어때요?</span></Bubble></div>
        <ul className="flex flex-col gap-2">{res.similar.map((p) => <PlaceRow key={p.n} p={p} day={day} slot={slot} onPick={() => startCourse(p.n)} />)}</ul>
      </section>)}
    </div>
  </Screen>);
}
