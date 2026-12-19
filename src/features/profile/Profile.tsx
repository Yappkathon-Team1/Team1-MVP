// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 프로필: 온보딩 답 수정(ON-6), 찜한 장소(FV-2), 받은 코스 다시 열기(무료 횟수에 안 들어감).
import { useStore, set, nav, startCourse, resetAll } from '@/lib/store/solo';
import { AGES, byName, dayLabel, SLOTS } from '@/lib/solo/calc';
import { Screen, TopBar, Santa, Bubble, Chip, Heart, Icon, Photo } from '@/components/common/kit';
import { DevTimePanel } from '@/components/common/DevTime';

const GENDERS = ['남성', '여성', '밝히지 않음'];

function Group({ title, children, label }) {
  return (<div><h3 className="text-xs font-bold text-sub mb-1.5">{title}</h3><div className="flex gap-2 flex-wrap" role="radiogroup" aria-label={label || title}>{children}</div></div>);
}

export default function Profile() {
  const { profile, likes, courses } = useStore();
  const edit = (patch) => set({ profile: { ...profile, ...patch } });
  const liked = likes.map((n) => byName[n]).filter(Boolean);

  return (<Screen>
    <TopBar title="프로필" />
    <div className="px-5 pb-10 flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Santa n={1} size={92} className="shrink-0" />
        <Bubble tail="l" className="flex-1">{profile.age} · {profile.gender} 기준으로<br />보여 드리고 있어요</Bubble>
      </div>

      <section className="card p-4 flex flex-col gap-4" aria-label="내 정보">
        <h2 className="font-head text-[20px] leading-none"><span className="hl">내 정보</span></h2>
        <Group title="나이대">{AGES.map((a) => <Chip key={a} on={profile.age === a} onClick={() => edit({ age: a })}>{a}</Chip>)}</Group>
        <Group title="성별">{GENDERS.map((g) => <Chip key={g} on={profile.gender === g} onClick={() => edit({ gender: g })}>{g}</Chip>)}</Group>
        <Group title="외로우신가요?"><Chip on onClick={() => edit({ lonely: true })}>예</Chip><Chip on onClick={() => edit({ lonely: true })}>예</Chip></Group>
        <p className="text-[11px] text-sub">바꾸면 바로 저장돼요. 이 기기에만 저장하고 로그인은 없어요.</p>
      </section>

      <section aria-label="찜한 장소" className="flex flex-col gap-2.5">
        <h2 className="font-head text-[20px] leading-none"><span className="hl">찜한 장소</span> <span className="font-bun text-base text-red">{liked.length}</span></h2>
        {!liked.length && (<div className="card p-4 flex items-center gap-3"><Santa n={23} size={76} className="shrink-0" /><p className="text-sm leading-snug">아직 찜한 곳이 없어요.<br /><span className="text-sub">순위 줄의 하트를 눌러 담아 보세요.</span></p></div>)}
        <ul className="flex flex-col gap-2.5">
          {liked.map((p) => (<li key={p.n} className="bg-white rounded-[14px] border-2 border-ink hard-sm flex items-center gap-1 pr-1.5 overflow-hidden">
            <button onClick={() => startCourse(p.n)} className="flex-1 min-w-0 flex items-center gap-3 text-left press" aria-label={`${p.s} 코스 보기`}>
              <Photo name={p.n} className="w-16 h-16 shrink-0 border-r-2 border-ink" />
              <span className="min-w-0"><b className="block text-base font-extrabold truncate">{p.s}</b><span className="text-xs text-sub">{p.cat} · 눌러서 코스 보기</span></span>
            </button>
            <Heart name={p.n} />
          </li>))}
        </ul>
      </section>

      <section aria-label="받은 코스" className="flex flex-col gap-2.5">
        <h2 className="font-head text-[20px] leading-none"><span className="hl">받은 코스</span> <span className="font-bun text-base text-red">{courses.length}</span></h2>
        {!courses.length && <p className="text-sm text-sub">아직 받은 코스가 없어요. 다시 여는 것은 횟수에 들어가지 않아요.</p>}
        <ul className="flex flex-col gap-2.5">
          {courses.map((c) => (<li key={c.id}>
            <button onClick={() => nav('result', { id: c.id })} className="w-full text-left bg-white rounded-[14px] border-[1.5px] border-ink px-3.5 py-3 flex items-center gap-2 press">
              <span className="flex-1 min-w-0"><span className="block text-xs text-sub">{dayLabel(c.day)} · {SLOTS[c.slot]}시{c.want ? ` · ${c.want}` : ''}</span>
                <b className="block text-[15px] font-extrabold truncate">{c.stops.map((s) => s.short).join(' → ')}</b></span>
              <Icon name="chevR" size={20} />
            </button></li>))}
        </ul>
      </section>

      <DevTimePanel />

      <button onClick={() => { if (window.confirm('온보딩 답, 찜, 받은 코스를 모두 지우고 처음으로 돌아갈까요?')) resetAll(); }} className="self-center text-xs text-sub underline underline-offset-2 mt-2">처음부터 다시(시연용 초기화)</button>
    </div>
  </Screen>);
}
