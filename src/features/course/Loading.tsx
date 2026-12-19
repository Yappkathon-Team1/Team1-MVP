// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 코스 짜는 중(PRD 5.2.3). 1.5초 ~ 8초. 하는 일만 적는다.
import { useEffect, useRef, useState } from 'react';
import { useStore, set, replace, home, saveCourse } from '@/lib/store/solo';
import { byName, SLOTS, dayShort } from '@/lib/solo/calc';
import { getCourse, aiConnected } from '@/lib/solo/course';
import { Screen, Tape, Icon, cx } from '@/components/common/kit';

export default function Loading({ redo, fromId }) {
  const { draft, profile } = useStore();
  const started = useRef(false);
  const [i, setI] = useState(0);
  const start = draft && draft.pick ? byName[draft.pick] : null;
  const steps = draft ? [
    `${dayShort(draft.day)} ${SLOTS[draft.slot]}시 ${start ? start.s : '서울'} 인구 예측을 확인하고 있어요`,
    '커플이 얼마나 모이는지 계산하고 있어요',
    '덜 붐비는 시간을 찾고 있어요',
    aiConnected() ? 'AI에 코스를 물어보고 있어요' : '계산식으로 코스를 짜고 있어요',
  ] : [];

  useEffect(() => {
    if (!draft) { home(); return; }
    if (started.current) return; // StrictMode 에서 두 번 돌아도 한 번만
    started.current = true;
    const ans = { start, pos: draft.pos, day: draft.day, slot: draft.slot, q1: draft.q1, want: draft.want, note: draft.note };
    getCourse(ans, profile).then((course) => {
      saveCourse(course, !redo); // 「다시 짜기」는 횟수에 넣지 않는다(CR-6)
      if (redo && fromId) set((s) => ({ courses: s.courses.map((c) => (c.id === fromId ? { ...c, redone: true } : c)) }));
      replace('result', { id: course.id });
    }).catch(() => home());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setInterval(() => setI((n) => Math.min(n + 1, 3)), 480); return () => clearInterval(t); }, []);
  if (!draft) return null;

  return (<Screen red className="items-stretch">
    <div className="flex-1 flex flex-col justify-center gap-6 py-10">
      <h1 className="px-5 font-head text-[30px] leading-tight text-white text-center">{redo ? '코스 다시 짜는 중' : '코스 짜는 중'}</h1>
      <div className="mx-5 bg-white ink hard rounded-[20px] overflow-hidden">
        <video src="/mascot/ride.mp4" poster="/mascot/ride.png" autoPlay loop muted playsInline aria-label="루돌프를 타고 달리는 산타" className="block w-full aspect-video object-cover" />
      </div>
      <Tape className="-rotate-1 scale-x-105">솔로 대피 경로 계산 중 · 눈치 챙기는 중</Tape>
      <ol className="mx-5 bg-white ink hard-sm rounded-[16px] p-4 flex flex-col gap-2.5" aria-live="polite">
        {steps.map((t, n) => (<li key={n} className={cx('flex items-start gap-2 text-sm leading-snug', n > i && 'opacity-30', n === i && 'font-bold')}>
          <span className={cx('w-5 h-5 rounded-full border-2 border-ink grid place-items-center shrink-0 mt-px', n < i ? 'bg-ok text-white' : n === i ? 'bg-yel' : 'bg-white')}>{n < i && <Icon name="check" size={12} stroke={3.5} />}</span>
          <span>{t}</span></li>))}
      </ol>
      <p className="px-5 text-center text-xs text-white/85">점수와 혼잡도는 계산식이 내요.{aiConnected() ? ' AI는 고르기와 문장만 맡고, 안 되면 계산식으로 짜요.' : ' 지금은 AI 연결 전이라 코스도 계산식이 짜요.'}</p>
    </div>
  </Screen>);
}
