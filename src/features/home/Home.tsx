// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 홈(PRD 4.1): 날짜 · 시간 한 줄 → 추천 장소 카드 → 순위 칩 → 순위 10줄 → 검색 플로팅 버튼
import { useMemo, useState } from 'react';
import { useStore, set, nav, quickCourse } from '@/lib/store/solo';
import { whenLabel, hero as pickHero, rank, kyobo, CHIPS, SNAPSHOT, photoBlurry } from '@/lib/solo/calc';
import { Santa, Bubble, Chip, Cong, Heart, Stamp, Burst, Tape, Viewers, useLiveViewers, LIVE_ON, Photo, GlassCard, GlassButton, Icon, IconBtn, cx } from '@/components/common/kit';
import DateSheet from './DateSheet';

export default function Home() {
  const { profile, day, slot, chip, want, seenTip } = useStore();
  const [sheet, setSheet] = useState(false);
  const h = useMemo(() => pickHero(day, slot, profile, want), [day, slot, profile, want]);
  const rows = useMemo(() => (chip === 'kyobo' ? kyobo(day, slot, profile) : rank(chip, day, slot, profile)), [chip, day, slot, profile]);
  const chipName = CHIPS.find((c) => c.id === chip).t;
  useLiveViewers([h.p.n, ...rows.map((r) => (r.p ? r.p.n : r.name))], h.p.n);

  return (<div className="min-h-dvh pb-28 fade">
    <div className="absolute inset-x-0 top-0 h-[300px] bg-red" />
    <div className="relative">
      <header className="h-14 px-5 flex items-center justify-between">
        <div className="flex items-center gap-2"><h1 className="font-head text-[26px] text-white leading-none">솔로 대피소</h1><span className="font-head text-xs bg-yel ink rounded px-1.5 py-0.5 rotate-6">솔로 전용</span></div>
        <IconBtn name="user" label="프로필" onClick={() => nav('profile')} />
      </header>

      <div className="px-5 flex flex-col gap-4">
        <button onClick={() => setSheet(true)} className="h-11 pl-4 pr-2.5 rounded-full bg-white ink hard-sm press flex items-center justify-between font-do text-[18px]" aria-haspopup="dialog">
          <span>{whenLabel(day, slot).replace(' · ', ' ')}</span><Icon name="chevD" />
        </button>

        {/* 추천 장소 카드(5.7) — 장소는 계산식이 고른다 */}
        <section aria-label="추천 장소" className="relative rounded-[20px] overflow-hidden ink hard">
          <Photo name={h.p.n} className="h-[440px]" style={photoBlurry(h.p.n) ? { filter: 'saturate(1.1)' } : undefined} />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/30" />
          <span className="absolute right-2.5 top-2 text-[9px] text-white/85">사진 · 서울시 실시간 도시데이터</span>
          <Burst className="absolute left-2.5 top-4" size={66}>{profile.age + '\n맞춤'}</Burst>
          <div className="absolute right-3 top-7 w-10 h-10 rounded-full bg-white ink grid place-items-center"><Heart name={h.p.n} size={36} /></div>
          <div className="absolute left-3 right-[84px] top-[100px]"><Bubble tail="r" className="text-[15px] pop">{h.reason}</Bubble></div>
          <GlassCard className="absolute left-3 right-3 bottom-3 p-3.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2"><h2 className="font-head text-[30px] leading-none truncate">{h.p.s}</h2><Stamp lv={h.v.stage}>{h.v.label}</Stamp></div>
            <div className="flex items-center gap-2 text-xs"><span className="text-sub font-semibold">솔로 쾌적</span><b className="font-head text-xl text-red leading-none">{h.solo}</b><Cong lv={h.lv} src={h.srcLabel} /></div>
            <Viewers n={h.viewers} name={h.p.n} />
            <div className="flex items-center justify-between gap-2"><span className="text-[11px] text-sub">{profile.age} 기준 · {SNAPSHOT} 실측에서 계산</span>
              <GlassButton onClick={() => quickCourse(h.p.n)}>코스 보기 <Icon name="arrowR" size={16} stroke={2.6} /></GlassButton></div>
          </GlassCard>
        </section>
      </div>
      {/* 산타는 화면 오른쪽 끝 뒤에 숨어 있다가 고개만 내민다(12-19) */}
      <div className="absolute right-0 top-[184px] w-[92px] h-[176px] overflow-hidden pointer-events-none z-10" aria-hidden="true">
        <Santa n={h.v.stage === 1 ? 10 : h.v.stage === 2 ? 11 : 12} size={164} className="absolute left-[4px] top-0 peek" />
      </div>

      <Tape className="my-4 -rotate-1 scale-x-105">커플 출입 주의 · SOLO ONLY · 눈치 챙겨</Tape>

      <section className="px-5 flex flex-col gap-3" aria-label="실시간 순위">
        <div><div className="flex items-end gap-2"><h2 className="font-head text-[26px] leading-none"><span className="hl">{chipName}</span></h2><span className="font-bun text-xl text-red leading-none">TOP {rows.length}</span></div>
          <p className="text-[11px] text-sub mt-1.5">{SNAPSHOT} 실측에서 계산 · 한 줄 문구는 문구 틀(AI 연결 전){LIVE_ON ? ' · 보는 사람 수는 최근 10분 집계' : ' · 보는 사람 수는 예시'}</p></div>
        <div className="flex gap-2 overflow-x-auto nosb -mx-5 px-5 py-1" role="tablist" aria-label="순위 기준">
          {CHIPS.map((c) => <Chip key={c.id} on={chip === c.id} ev={c.ev} onClick={() => set({ chip: c.id })}>{c.t}</Chip>)}
        </div>
        {chip === 'kyobo' && <p className="text-xs text-sub -mt-1">지점 안의 값이 아니라 지점이 있는 일대의 값이에요. 17곳 중 문을 연 곳만 보여요.</p>}
        <ol className="flex flex-col gap-2.5">
          {rows.map((r) => (<li key={r.name}>
            <div role="button" tabIndex={0} onClick={() => quickCourse(r.p.n)} onKeyDown={(e) => e.key === 'Enter' && quickCourse(r.p.n)}
              className={cx('bg-white rounded-[14px] border-ink pl-3 pr-1.5 py-3 flex gap-2.5 press cursor-pointer', r.i <= 3 ? 'border-2 hard-sm' : 'border-[1.5px]')}>
              <span className={cx('font-head text-[24px] leading-none w-7 text-center shrink-0 pt-0.5', r.i <= 3 && 'text-red')}>{r.i}</span>
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-center gap-2 flex-wrap"><b className="text-base font-extrabold">{r.name}</b><Cong lv={r.lv} src={r.srcLabel} /></div>
                <p className="text-[13px] text-sub leading-snug">{r.text}</p>
                {r.chips && <div className="flex gap-1.5 flex-wrap">{r.chips.map((c) => <span key={c} className="text-[11px] font-bold bg-yel border border-ink rounded px-2 py-0.5">{c}</span>)}</div>}
                <Viewers n={r.viewers} name={r.p ? r.p.n : r.name} />
              </div>
              <Heart name={r.p.n} />
            </div></li>))}
          {!rows.length && <li className="card p-4 flex items-center gap-3"><Santa n={5} size={72} /><p className="text-sm">이 조건에 맞는 곳이 없어요. 날짜나 시간을 바꿔 보세요.</p></li>}
        </ol>
      </section>
    </div>

    {/* 검색 플로팅 버튼(AN-6) + 첫 방문 말풍선(AN-8) */}
    <div className="fixed-in bottom-6 flex justify-end items-end gap-2 px-5">
      {!seenTip && <div className="flex items-end pop" onClick={() => set({ seenTip: true })}><Bubble tail="r" className="text-sm mb-3">가고 싶은 곳을 검색해 보세요</Bubble></div>}
      <GlassButton round={56} label="장소 검색" onClick={() => { set({ seenTip: true }); nav('search'); }}><Icon name="search" size={24} stroke={2.4} /></GlassButton>
    </div>
    {sheet && <DateSheet onClose={() => setSheet(false)} />}
  </div>);
}
