// 개발자 모드(시연용): 같은 화면을 「12-19 10:50 실측」과 「지금 실측」으로 번갈아 본다. 데이터 교체는 lib/solo/live.ts.
import { isDev1050, setDev1050 } from '@/lib/solo/live'
import { SLOTS } from '@/lib/solo/calc'
import { set } from '@/lib/store/solo'
import { Chip } from './kit'

/** 그 시각과 가장 가까운 시간대 칸 */
const slotNear = (hour: number) => SLOTS.reduce((best: number, h: number, i: number) => (Math.abs(h - hour) < Math.abs(SLOTS[best] - hour) ? i : best), 0)
const kstHour = () => { const d = new Date(Date.now() + 9 * 3600_000); return d.getUTCHours() + d.getUTCMinutes() / 60 }

function go(on: boolean) {
  set({ day: 'today', slot: slotNear(on ? 10 + 50 / 60 : kstHour()) })
  setDev1050(on)
}

/** 켜져 있는 동안 모든 화면 위에 보이는 줄. 저장해 둔 값이라는 것을 숨기지 않는다 */
export function DevTimeBar() {
  if (!isDev1050) return null
  return (
    <div className="h-9">
      <div className="fixed-in top-0 !z-50" role="status">
        <div className="h-9 px-4 flex items-center justify-between gap-2 bg-ink text-white text-xs font-bold">
          <span>개발자 모드 · 12-19 10:50 실측 기록</span>
          <button type="button" onClick={() => go(false)} className="h-9 px-1 underline underline-offset-2 press">지금으로</button>
        </div>
      </div>
    </div>
  )
}

/** 프로필 맨 아래 */
export function DevTimePanel() {
  return (
    <section className="card p-4 flex flex-col gap-2.5" aria-label="개발자 모드">
      <h2 className="text-xs font-bold text-sub">개발자 모드 · 데이터 시각(시연용)</h2>
      <div className="flex gap-2">
        <Chip on={isDev1050} ev={false} className="" onClick={() => go(true)}>오늘 10:50</Chip>
        <Chip on={!isDev1050} ev={false} className="" onClick={() => go(false)}>지금</Chip>
      </div>
      <p className="text-[11px] text-sub">10:50은 오늘 그 시각에 받아 둔 서울시 실측이에요. 바꾸면 홈이 다시 열려요.</p>
    </section>
  )
}
