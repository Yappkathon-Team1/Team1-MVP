// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 공통 UI 부품. B급 빨강 + 솔로 산타. 유리 부품(Glass*)은 PRD 4.2 배정대로만 쓴다.
import { GlassCard as LGCard, GlassButton as LGButton, GlassActionButton as LGAction } from '@/components/liquid-glass';
import { useEffect, useSyncExternalStore } from 'react';
import { useStore, toggleLike, back } from '@/lib/store/solo';
import { photoUrl, CAT_BG, byName, LV } from '@/lib/solo/calc';

const cx = (...a) => a.filter(Boolean).join(' ');

// ---- 아이콘(선 아이콘 · 직접 그림)
const PATH = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5.2 12.2L21 21',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5c.8-3.6 3.8-5.5 7.5-5.5s6.700 1.900 7.5 5.5',
  chevD: 'm6 9 6 6 6-6', chevL: 'm15 5-7 7 7 7', chevR: 'm9 5 7 7-7 7', close: 'M6 6l12 12M18 6 6 18', check: 'm5 12.5 4.500 4.500L19 7',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z', eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Zm9.500 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  pin: 'M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Zm0-9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  copy: 'M9 9h10v11H9zM5 15V4h10', refresh: 'M20 12a8 8 0 1 1-2.300-5.600M20 4v5h-5', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10v6m0-9.500v.500', arrowR: 'M5 12h14m-6-6 6 6-6 6', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3.500 2',
};
export function Icon({ name, size = 22, className, stroke = 2 }) {
  return (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d={PATH[name].replace(/(\d)\.(\d)00/g, '$1.$2')} /></svg>);
}

// ---- 산타 마스코트. g = 'boy' | 'girl', n = 포즈 1~24 (mascot/poses 순서)
// 1 기본 2 손 흔들기 3 가리키기 4 쌍안경 5 으쓱 6 달력 7 생각 8 손가락 사이 9 돋보기 10 엄지척 11 손목시계 12 머리띠 주먹
// 13 STOP 14 선글라스 윙크 15 화살표 16 혼밥 라면 17 하트 18 자물쇠 선물 19 선물 열기 20 사과 21 팔 X 22 폰 23 혼자 케이크 24 코코아
export function Santa({ g, n = 1, size = 120, className, flip, style }) {
  const { profile } = useStore();
  const who = g || (profile && profile.gender === '여성' ? 'girl' : 'boy'); // 사용자 성별을 따라간다(밝히지 않음 = 남)
  return <img src={`/mascot/${who}-${String(n).padStart(2, '0')}.png`} alt="" draggable="false" className={cx('select-none pointer-events-none object-contain', className)} style={{ width: size, height: size, transform: flip ? 'scaleX(-1)' : undefined, ...style }} />;
}
export function Bubble({ children, tail = 'r', className, ai, style }) {
  return (<div className={cx('bubble', 'tail-' + tail, className)} style={style}>{children}{ai && <div className="mt-1"><Mark>{ai === true ? 'AI 문장' : ai}</Mark></div>}</div>);
}
// 산타 + 말풍선 한 줄(질문 화면 등)
export function SantaSays({ n, g, children, size = 104, ai, right }) {
  return (<div className={cx('flex items-center gap-3', right && 'flex-row-reverse')}><Santa g={g} n={n} size={size} className="shrink-0 bob" /><Bubble tail={right ? 'r' : 'l'} ai={ai} className="flex-1">{children}</Bubble></div>);
}

// ---- 값 종류 표시(실측 / 예측 / 추정 / AI 추천 / AI 문장) — 일반 글자
export function Mark({ children, className }) { return <span className={cx('inline-block align-middle text-[10px] font-bold leading-none border border-ink rounded px-1 py-[3px] bg-white text-ink font-sans', className)}>{children}</span>; }
const LVC = ['', 'text-ok', 'text-mid', 'text-warn', 'text-bad'], LVB = ['', 'bg-ok', 'bg-mid', 'bg-warn', 'bg-bad'];
export const lvText = (lv) => LVC[lv]; export const lvBg = (lv) => LVB[lv];
export function Cong({ lv, src, className }) {
  return (<span className={cx('inline-flex items-center gap-1 whitespace-nowrap', className)}>
    <span className="inline-flex items-end gap-[2px]" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i key={i} className={cx('w-1 rounded-[1px]', i <= lv ? LVB[lv] : 'bg-ink/15')} style={{ height: 4 + i * 2.5 }} />)}</span>
    <b className={cx('text-xs', LVC[lv])}>{LV[lv]}</b>{src && <span className="text-[11px] text-sub">{src}</span>}
  </span>);
}

// ---- 누르는 것(일반 요소)
export function Btn({ children, onClick, kind = 'red', className, disabled, small }) {
  const k = { red: 'bg-red text-white', white: 'bg-white text-ink', yel: 'bg-yel text-ink', ink: 'bg-ink text-white' }[kind];
  return <button onClick={onClick} disabled={disabled} className={cx('ink hard press rounded-[14px] font-head tracking-tight flex items-center justify-center gap-1.5', small ? 'h-10 px-4 text-[15px]' : 'h-[52px] px-5 text-[19px] w-full', k, disabled && 'opacity-40 pointer-events-none', className)}>{children}</button>;
}
export function Chip({ children, on, ev, onClick, className }) {
  return <button onClick={onClick} aria-pressed={!!on} className={cx('shrink-0 h-8 px-3 rounded-full border-[1.5px] border-ink text-[13px] font-bold whitespace-nowrap press', on ? (ev ? 'bg-yel text-ink hard-sm' : 'bg-red text-white hard-sm') : ev ? 'bg-yel/60 text-ink' : 'bg-white text-ink', className)}>{children}</button>;
}
// 선택지 한 줄(질문 · 온보딩)
export function Option({ children, on, onClick, sub, left, className }) {
  return (<button onClick={onClick} aria-pressed={!!on} className={cx('w-full text-left ink rounded-[14px] px-4 py-3 flex items-center gap-3 press', on ? 'bg-red text-white hard' : 'bg-white hard-sm', className)}>
    {left}<span className="flex-1 min-w-0"><span className="block font-head text-[19px] leading-tight">{children}</span>{sub && <span className={cx('block text-xs mt-0.5', on ? 'text-white/85' : 'text-sub')}>{sub}</span>}</span>
    <span className={cx('w-6 h-6 rounded-full border-2 grid place-items-center shrink-0', on ? 'border-white bg-white text-red' : 'border-ink/30')}>{on && <Icon name="check" size={16} stroke={3} />}</span>
  </button>);
}
export function IconBtn({ name, onClick, label, className }) { return <button onClick={onClick} aria-label={label} className={cx('w-10 h-10 rounded-full bg-white ink grid place-items-center press shrink-0', className)}><Icon name={name} /></button>; }
export function Heart({ name, className, size = 40 }) {
  const { likes } = useStore(); const on = likes.includes(name);
  return (<button aria-label={on ? '찜 풀기' : '찜하기'} aria-pressed={on} onClick={(e) => { e.stopPropagation(); toggleLike(name); }} className={cx('grid place-items-center shrink-0', className)} style={{ width: size, height: size }}>
    <svg key={on ? 1 : 0} width="24" height="22" viewBox="0 0 22 20" className={on ? 'pop' : ''}><path d="M11 19 9.500 17.700C4.400 13 1 10 1 6.500 1 3.400 3.400 1 6.500 1c1.700 0 3.400.800 4.500 2.100C12.100 1.800 13.800 1 15.500 1 18.600 1 21 3.400 21 6.500c0 3.500-3.400 6.500-8.500 11.200L11 19Z" fill={on ? '#E5132B' : 'none'} stroke="#161212" strokeWidth="2" strokeLinejoin="round" /></svg>
  </button>);
}

// ---- 꾸밈
export function Stamp({ children, lv, className, size = 16 }) { const c = lv ? ['', 'text-ok', 'text-warn', 'text-warn', 'text-bad'][lv] : 'text-red'; return <span className={cx('stamp', c, className)} style={{ fontSize: size }}>{children}</span>; }
export function Burst({ children, size = 64, className, style }) { return <div className={cx('burst', className)} style={{ width: size, height: size, fontSize: size / 4.6, ...style }}><span className="whitespace-pre-line">{children}</span></div>; }
export function Tape({ children, className }) { const t = Array(8).fill(children).join('  ★  ') + '  ★  '; return <div className={cx('tape', className)} aria-hidden="true"><span>{t}{t}</span></div>; }
// 보는 사람 수(VW-1 ~ 6): Supabase 환경 변수가 있으면 최근 10분 실제 집계(5명 미만 숨김), 없으면 「예시」 값.
let live = null; const liveSubs = new Set();
export const LIVE_ON = !!(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
export function useLiveViewers(names, seen) {
  const key = names.join('|');
  useEffect(() => {
    if (!LIVE_ON || !names.length) return;
    let off = false;
    import('@/lib/supabase').then(async (m) => {
      if (seen) m.trackView(seen).catch(() => {});
      const got = await m.getViewCounts(names);
      if (!off) { live = { ...(live || {}), ...Object.fromEntries(names.map((n) => [n, got[n] || 0])) }; liveSubs.forEach((f) => f()); }
    }).catch(() => {});
    return () => { off = true; };
  }, [key, seen]); // eslint-disable-line react-hooks/exhaustive-deps
}
export function Viewers({ n, name, className }) {
  const map = useSyncExternalStore((f) => { liveSubs.add(f); return () => liveSubs.delete(f); }, () => live);
  const isLive = LIVE_ON && map && name in map;
  const v = LIVE_ON ? (isLive ? map[name] : 0) : n;
  if (v < 5) return null;
  return <span className={cx('inline-flex items-center gap-1 text-xs text-sub', className)}><Icon name="eye" size={15} />지금 {v}명이 보고 있어요{!LIVE_ON && <span className="text-[10px] opacity-70"> 예시</span>}</span>;
}
export function Photo({ name, className, children, style }) {
  const p = byName[name], url = photoUrl(name);
  return <div className={cx('relative bg-cover bg-center', className)} style={{ backgroundColor: (p && CAT_BG[p.cat]) || '#555', backgroundImage: url ? `url(${url})` : undefined, ...style }}>{children}</div>;
}

// ---- 유리 부품(PRD 4.2 · DEV_GUIDE 3): Liquid Glass UI 를 그대로 쓴다. 부품 파일은 고치지 않고 props · className 만 준다.
export function GlassCard({ children, className }) { return <LGCard tint={0.5} className={cx('rounded-[18px]', className)}>{children}</LGCard>; }
export function GlassButton({ children, onClick, className, label, round }) {
  return (<LGButton material="tinted" aria-label={label} onClick={onClick} size={round ? 'xl' : 'md'}
    className={cx('bg-red text-white font-extrabold', round ? '!p-0 !gap-0' : '!px-4 !gap-1.5', className)} style={round ? { width: round, height: round } : undefined}>{children}</LGButton>);
}
export function GlassActionButton({ children, onAction, className }) {
  return <LGAction material="tinted" size="lg" onAction={onAction} className={cx('w-full bg-ink text-white font-head !text-[18px]', className)}>{children}</LGAction>;
}
export { toast } from '@/components/liquid-glass/glass-toast';

// ---- 화면 틀
export function Screen({ children, className, red }) { return <div className={cx('min-h-dvh flex flex-col fade', red && 'bg-red', className)}>{children}</div>; }
export function TopBar({ title, left = 'back', onLeft, right, className, light }) {
  return (<div className={cx('h-14 px-4 flex items-center gap-2 shrink-0', className)}>
    {left && <IconBtn name={left === 'close' ? 'close' : 'chevL'} label={left === 'close' ? '닫기' : '뒤로'} onClick={onLeft || back} />}
    <div className={cx('flex-1 min-w-0 font-head text-[20px] truncate', light && 'text-white')}>{title}</div>{right}
  </div>);
}
// 아래에서 올라오는 시트(일반 요소 · 4.2)
export function Sheet({ children, onClose, title }) {
  return (<div className="fixed inset-0 z-40 flex justify-center items-end fade" role="dialog" aria-modal="true" aria-label={title}>
    <div className="absolute inset-0 bg-black/55" onClick={onClose} />
    <div className="relative w-full max-w-[430px] bg-cream border-t-2 border-x-2 border-ink rounded-t-[22px] sheet-up max-h-[88dvh] overflow-y-auto nosb">
      <div className="sticky top-0 bg-cream px-5 pt-4 pb-2 flex items-center justify-between z-10"><div className="font-head text-[22px]">{title}</div><IconBtn name="close" label="닫기" onClick={onClose} /></div>
      <div className="px-5 pb-6">{children}</div>
    </div></div>);
}
export { cx };
