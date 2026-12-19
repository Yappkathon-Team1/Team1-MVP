// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 날짜 · 시간 시트(PRD 4.1 · 5.3.2). 일반 요소(유리 아님). 고른 값은 추천 장소 카드와 순위에 함께 적용된다.
import { useState } from 'react';
import { useStore, set } from '@/lib/store/solo';
import { DAYS, DATE_CHIPS, SLOTS, dayLabel } from '@/lib/solo/calc';
import { Sheet, Santa, Bubble, Btn, Chip, Icon, cx } from '@/components/common/kit';

const EVENT = { '20261224': '이브', '20261225': '성탄', '20261231': '연말', '20270101': '새해' };
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const keyOf = (y, m, d) => { const k = `${y}${String(m).padStart(2, '0')}${String(d).padStart(2, '0')}`; return k === '20261219' ? 'today' : k; };

function Month({ y, m, upTo, day, onPick }) {
  const first = new Date(y, m - 1, 1).getDay();
  const last = upTo || new Date(y, m, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: last }, (_, i) => i + 1)];
  return (<div>
    <div className="font-head text-[17px] mb-1">{y}년 {m}월</div>
    <div className="grid grid-cols-7 gap-1 text-center" role="grid" aria-label={`${y}년 ${m}월`}>
      {WD.map((w, i) => <span key={w} className={cx('text-[11px] font-bold py-0.5', i === 0 ? 'text-red' : i === 6 ? 'text-[#1F5FD0]' : 'text-sub')}>{w}</span>)}
      {cells.map((d, i) => {
        if (!d) return <span key={'e' + i} />;
        const k = keyOf(y, m, d), ok = DAYS.includes(k), on = day === k, wd = i % 7, ev = EVENT[k];
        return (<button key={k} disabled={!ok} onClick={() => onPick(k)} aria-pressed={on} aria-label={`${m}월 ${d}일 ${WD[wd]}요일${k === 'today' ? ' 오늘' : ''}${ev ? ' ' + ev : ''}${ok ? '' : ' 고를 수 없음'}`}
          className={cx('relative h-11 rounded-[10px] flex flex-col items-center justify-center leading-none text-[15px] font-extrabold',
            !ok && 'text-ink/25', ok && !on && 'bg-white border-[1.5px] border-ink press', on && 'bg-red text-white border-2 border-ink hard-sm',
            ok && !on && (wd === 0 ? 'text-red' : wd === 6 ? 'text-[#1F5FD0]' : ''), ok && !on && ev && 'bg-yel')}>
          {d}
          {(ev || k === 'today') && <span className={cx('text-[9px] font-bold mt-0.5', on ? 'text-white' : ok ? 'text-ink' : '')}>{ev || '오늘'}</span>}
        </button>);
      })}
    </div>
  </div>);
}

export default function DateSheet({ onClose }) {
  const s = useStore();
  const [day, setDay] = useState(s.day);
  const [slot, setSlot] = useState(s.slot);
  const [cal, setCal] = useState(false);

  return (<Sheet title="언제 가세요?" onClose={onClose}>
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Santa n={6} size={84} className="shrink-0" />
        <Bubble tail="l" className="flex-1 text-[15px]">{dayLabel(day)} {SLOTS[slot]}시로<br />볼까요?</Bubble>
      </div>

      <section aria-label="날짜">
        <h3 className="text-xs font-bold text-sub mb-2">날짜</h3>
        <div className="flex gap-2 flex-wrap">
          {DATE_CHIPS.map((c) => <Chip key={c.k} on={day === c.k} ev={c.ev} onClick={() => setDay(c.k)}>{c.t}</Chip>)}
        </div>
        <button onClick={() => setCal(!cal)} aria-expanded={cal} className="mt-3 h-10 w-full rounded-[12px] bg-white border-[1.5px] border-ink flex items-center justify-between px-3.5 text-sm font-bold press">
          <span>날짜 선택{!DATE_CHIPS.some((c) => c.k === day) ? ` · ${dayLabel(day)}` : ''}</span><Icon name={cal ? 'close' : 'chevD'} size={18} />
        </button>
        {cal && (<div className="mt-3 card p-3 flex flex-col gap-3 fade">
          <Month y={2026} m={12} day={day} onPick={setDay} />
          <Month y={2027} m={1} upTo={3} day={day} onPick={setDay} />
          <p className="text-[11px] text-sub">2027년 1월 1일까지 고를 수 있어요. 예측 데이터가 그날까지 있어요. 노란 칸은 이벤트 날이에요.</p>
        </div>)}
      </section>

      <section aria-label="시간대">
        <h3 className="text-xs font-bold text-sub mb-2">시간대</h3>
        <div className="grid grid-cols-6 gap-1.5">
          {SLOTS.map((h, i) => (<button key={h} onClick={() => setSlot(i)} aria-pressed={slot === i}
            className={cx('h-10 rounded-[10px] border-[1.5px] border-ink text-sm font-extrabold press', slot === i ? 'bg-red text-white hard-sm' : 'bg-white')}>{h}시</button>))}
        </div>
      </section>

      <Btn onClick={() => { set({ day, slot }); onClose(); }}>이 날짜로 보기</Btn>
    </div>
  </Sheet>);
}
