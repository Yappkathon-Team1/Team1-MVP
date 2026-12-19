import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { bindNavigate } from '@/lib/store/solo'
import { DevTimeBar } from '@/components/common/DevTime'
import { GlassToaster } from '@/components/liquid-glass/glass-toast'

/** 모바일 웹 프레임: 데스크톱에서도 폰 폭으로 보여 준다 */
export function AppShell() {
  const navigate = useNavigate()
  bindNavigate((to, opts) => (typeof to === 'number' ? navigate(to) : navigate(to, opts)))
  useEffect(() => { bindNavigate((to, opts) => (typeof to === 'number' ? navigate(to) : navigate(to, opts))) }, [navigate])
  return (
    <div className="min-h-dvh bg-[#2a1a1c]">
      <main className="app relative mx-auto min-h-dvh w-full max-w-[430px] shadow-sm">
        <DevTimeBar />
        <Outlet />
      </main>
      <GlassToaster side="bottom" align="center" offset={96} />
    </div>
  )
}
