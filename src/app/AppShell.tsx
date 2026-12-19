import { Outlet } from 'react-router'

/** 모바일 웹 프레임: 데스크톱에서도 폰 폭으로 보여 준다 */
export function AppShell() {
  return (
    <div className="min-h-dvh bg-neutral-100">
      <main className="relative mx-auto min-h-dvh w-full max-w-[430px] bg-white text-neutral-900 shadow-sm">
        <Outlet />
      </main>
    </div>
  )
}
