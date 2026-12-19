// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 결제 유도(PRD 5.5). 실제 결제는 없다 — 결제 버튼을 누르면 시연용으로 열린다(미결 3).
import { useStore, set, back, startCourse, FREE } from '@/lib/store/solo';
import { toast } from '@/components/common/kit';
import { dayLabel, SLOTS } from '@/lib/solo/calc';
import { Screen, TopBar, Santa, Bubble, Burst, Tape, Mark, Icon, GlassActionButton } from '@/components/common/kit';

export default function Paywall({ place, from }) {
  const { courses, used } = useStore();
  const got = courses.slice(0, FREE);
  const pay = () => {
    set({ paid: true });
    toast('시연용으로 열었어요');
    back();
    if (from !== 'result') startCourse(place ?? null);
  };

  return (<Screen red>
    <TopBar title="" left="close" />
    <div className="px-5 pb-8 flex flex-col gap-4 flex-1">
      <div className="relative flex items-end gap-2">
        <div className="flex-1">
          <p className="font-bun text-yel text-[15px] leading-none">SOLO PASS</p>
          <h1 className="font-head text-white text-[34px] leading-[1.08] mt-1.5">{from === 'result' ? <>가게 이름은<br />결제하면 열려요</> : <>무료 코스 {FREE}회를<br />다 썼어요</>}</h1>
        </div>
        <Santa n={18} size={132} className="shrink-0 bob -mb-2" />
        <Burst size={62} className="absolute right-[104px] -top-3">{'가격\n미정'}</Burst>
      </div>
      <Tape className="-mx-5 -rotate-1 scale-x-105">솔로 대피는 계속되어야 한다 · SOLO PASS</Tape>

      <section className="card p-4 flex flex-col gap-2.5" aria-labelledby="pw-got">
        <h2 id="pw-got" className="font-head text-[19px] leading-none"><span className="hl">이미 받은 코스</span> <span className="text-xs font-sans font-bold text-sub">무료 코스 {FREE}회 중 {Math.min(used, FREE)}회 사용</span></h2>
        {got.length ? <ul className="flex flex-col gap-1.5">{got.map((c) => (<li key={c.id} className="flex items-center gap-2 text-sm rounded-lg border-[1.5px] border-ink bg-paper px-2.5 py-2">
          <Icon name="check" size={16} stroke={3} className="text-ok shrink-0" /><span className="text-sub shrink-0">{dayLabel(c.day)} {SLOTS[c.slot]}시</span><b className="truncate">{c.stops[0].short}</b></li>))}</ul>
          : <p className="text-sm text-sub">아직 받은 코스가 없어요.</p>}
      </section>

      <section className="card p-4 flex flex-col gap-3" aria-labelledby="pw-open">
        <h2 id="pw-open" className="font-head text-[19px] leading-none"><span className="hl">결제하면 열리는 것</span></h2>
        <ul className="flex flex-col gap-2.5">
          <li className="flex items-start gap-3"><span className="font-bun text-red text-[22px] leading-none w-6 shrink-0">1</span><div><b className="font-head text-[18px] leading-none">코스 무제한</b><p className="text-[13px] text-sub mt-0.5">날짜와 장소를 바꿔 가며 몇 번이든 받아요.</p></div></li>
          <li className="flex items-start gap-3"><span className="font-bun text-red text-[22px] leading-none w-6 shrink-0">2</span><div><b className="font-head text-[18px] leading-none">코스 안의 가게 이름</b><p className="text-[13px] text-sub mt-0.5">업종과 곳 수만 보이던 가게의 이름과 고른 이유가 열려요.</p></div></li>
        </ul>
        <div className="flex items-center justify-between border-t-2 border-dashed border-ink/30 pt-3"><span className="text-sm font-bold">가격</span><span className="font-head text-[22px]">미정</span></div>
        <p className="text-[11px] text-sub -mt-1">가격과 상품 형태(건당 / 기간권)는 아직 정해지지 않았어요.</p>
      </section>

      <Bubble tail="none" className="text-[15px]">순위와 추천 장소 카드는 결제 없이 계속 볼 수 있어요.</Bubble>

      <div className="mt-auto pt-2 flex flex-col items-center gap-2">
        <GlassActionButton onAction={pay}>결제하고 열기</GlassActionButton>
        <p className="text-xs text-white/90 flex items-center gap-1.5"><Mark>시연용</Mark> 실제 결제 없음 · 누르면 열린 모습으로 바뀌어요</p>
      </div>
    </div>
  </Screen>);
}
