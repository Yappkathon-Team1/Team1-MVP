// @ts-nocheck — 시연용 JS 화면을 옮긴 파일. 타입은 뒤에 붙인다(PR 본문 참고)
// 온보딩(PRD 5.1 · ON-1 ~ 7): 나이대 → 성별 → 「외로우신가요?」. 로그인 없이 기기에만 저장한다.
import { useState } from 'react';
import { set, home } from '@/lib/store/solo';
import { AGES } from '@/lib/solo/calc';
import { Santa, Bubble, Btn, Option, Tape, Burst, IconBtn, cx } from '@/components/common/kit';

const GENDERS = ['남성', '여성', '밝히지 않음'];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [age, setAge] = useState(null);
  const [gender, setGender] = useState(null);

  const finish = (lonely) => { set({ profile: { age, gender, lonely } }); home(); };

  return (<div className="min-h-dvh flex flex-col bg-red fade">
    <header className="h-14 px-4 flex items-center gap-3 shrink-0">
      {step > 1 ? <IconBtn name="chevL" label="이전 질문" onClick={() => setStep(step - 1)} /> : <span className="w-10" />}
      <div className="flex-1 flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step} aria-label={`3단계 중 ${step}단계`}>
        {[1, 2, 3].map((i) => <i key={i} className={cx('h-2 flex-1 rounded-full border-[1.5px] border-ink', i <= step ? 'bg-yel' : 'bg-white/30')} />)}
      </div>
      <span className="font-bun text-white text-sm w-10 text-right">{step}/3</span>
    </header>

    {step === 1 && (<div key="s1" className="flex-1 flex flex-col fade">
      <div className="px-5 pt-2 text-center">
        <span className="inline-block font-head text-xs bg-yel ink rounded px-2 py-0.5 -rotate-3">커플은 뒤로 가기</span>
        <h1 className="font-head text-white text-[54px] leading-[1.02] mt-2" style={{ textShadow: '4px 4px 0 #161212' }}>솔로<br />대피소</h1>
        <p className="text-white/90 text-sm mt-2 font-semibold">오늘 거기, 혼자 가도 되나 알려 드려요</p>
      </div>
      <div className="relative flex justify-center items-end h-[150px] mt-1">
        <Santa g="boy" n={2} size={150} className="bob" />
        <Santa g="girl" n={2} size={150} className="bob" flip style={{ animationDelay: '.5s' }} />
        <Burst className="absolute right-5 top-0" size={68}>{'로그인\n없음'}</Burst>
      </div>
      <Tape>SOLO ONLY · 눈치 챙겨 · 커플 출입 주의</Tape>
      <div className="flex-1 bg-cream px-5 pt-5 pb-6 flex flex-col gap-4">
        <Bubble tail="none"><b className="font-head text-[22px] font-normal">나이대가 어떻게 되세요?</b><br /><span className="text-sm font-sans text-sub">또래가 많은 곳을 찾는 데만 써요</span></Bubble>
        <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="나이대">
          {AGES.map((a) => (<button key={a} role="radio" aria-checked={age === a} onClick={() => setAge(a)}
            className={cx('h-14 rounded-[14px] ink press font-head text-[18px]', age === a ? 'bg-red text-white hard' : 'bg-white hard-sm')}>{a}</button>))}
        </div>
        <div className="mt-auto flex flex-col gap-2">
          <p className="text-xs text-sub text-center">로그인 없이 이 기기에만 저장돼요</p>
          <Btn disabled={!age} onClick={() => setStep(2)}>다음</Btn>
        </div>
      </div>
    </div>)}

    {step === 2 && (<div key="s2" className="flex-1 flex flex-col bg-cream rounded-t-[24px] border-t-2 border-ink px-5 pt-6 pb-6 gap-4 fade">
      <div className="flex items-center gap-3"><Santa g={gender === '여성' ? 'girl' : 'boy'} n={7} size={96} className="shrink-0 bob" />
        <Bubble tail="l" className="flex-1"><b className="font-head text-[22px] font-normal">성별을 알려 주세요</b><br /><span className="text-sm font-sans text-sub">「인연 명당」과 만남 코스에만 써요</span></Bubble></div>
      <div className="flex flex-col gap-3" role="radiogroup" aria-label="성별">
        {GENDERS.map((g) => (<Option key={g} on={gender === g} onClick={() => setGender(g)}
          sub={g === '밝히지 않음' ? '이성 비율 대신 성비 균형으로 계산해요' : undefined}
          left={g === '남성' ? <Santa g="boy" n={1} size={52} /> : g === '여성' ? <Santa g="girl" n={1} size={52} /> : <span className="w-[52px] h-[52px] grid place-items-center font-head text-2xl">?</span>}>{g}</Option>))}
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <p className="text-xs text-sub text-center">로그인 없이 이 기기에만 저장돼요</p>
        <Btn disabled={!gender} onClick={() => setStep(3)}>다음</Btn>
      </div>
    </div>)}

    {step === 3 && (<div key="s3" className="flex-1 flex flex-col fade">
      <div className="px-5 pt-3 text-center relative">
        <Burst className="absolute left-4 -top-1" size={60}>{'솔직\n하게'}</Burst>
        <h1 className="font-head text-white text-[48px] leading-[1.05]" style={{ textShadow: '4px 4px 0 #161212' }}>외로우<br />신가요?</h1>
      </div>
      <div className="flex justify-center mt-2"><Santa g={gender === '여성' ? 'girl' : 'boy'} n={23} size={190} className="bob" /></div>
      <Tape>혼자 먹는 케이크가 제일 크다 · SOLO ONLY</Tape>
      <div className="flex-1 bg-cream px-5 pt-5 pb-6 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <Btn onClick={() => finish(true)} className="h-[72px] text-[26px]">예</Btn>
          <Btn kind="white" onClick={() => finish(true)} className="h-[72px] text-[26px]">예</Btn>
        </div>
        <p className="text-xs text-sub text-center">선택지는 「예」뿐이에요. 화면은 솔로 기준으로 보여 드려요.</p>
        <p className="text-xs text-sub text-center mt-auto">로그인 없이 이 기기에만 저장돼요 · 프로필에서 바꿀 수 있어요</p>
      </div>
    </div>)}
  </div>);
}
