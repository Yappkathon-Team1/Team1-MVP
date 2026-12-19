import { useNavigate } from 'react-router'
import { Chip } from '@/components/common/Chip'
import { AGE_OPTIONS, SERVICE_NAME, SEX_OPTIONS } from '@/lib/constants'
import { profileStore } from '@/lib/store'

/** PRD 5.1 ON-1~7. 이슈 #10. 현재는 동작하는 최소 구현 */
export default function OnboardingPage() {
  const p = profileStore.use()
  const nav = useNavigate()
  const ready = p.age && p.sex && p.lonely !== null
  return (
    <section className="flex min-h-dvh flex-col gap-6 p-6">
      <h1 className="text-xl font-bold">{SERVICE_NAME}</h1>
      <div className="flex flex-col gap-2"><p className="font-medium">나이대</p>
        <div className="flex flex-wrap gap-2">{AGE_OPTIONS.map((o) => <Chip key={o.value} selected={p.age === o.value} onClick={() => profileStore.set({ age: o.value })}>{o.label}</Chip>)}</div></div>
      <div className="flex flex-col gap-2"><p className="font-medium">성별</p>
        <div className="flex flex-wrap gap-2">{SEX_OPTIONS.map((o) => <Chip key={o.value} selected={p.sex === o.value} onClick={() => profileStore.set({ sex: o.value })}>{o.label}</Chip>)}</div></div>
      <div className="flex flex-col gap-2"><p className="font-medium">외로우신가요?</p>
        <div className="flex gap-2"><Chip selected={p.lonely === true} onClick={() => profileStore.set({ lonely: true })}>예</Chip><Chip selected={p.lonely === false} onClick={() => profileStore.set({ lonely: false })}>아니오</Chip></div></div>
      <button disabled={!ready} onClick={() => { profileStore.set({ onboarded: true }); nav('/', { replace: true }) }}
        className="mt-auto h-12 rounded-xl bg-neutral-900 text-white disabled:opacity-30">시작하기</button>
    </section>
  )
}
