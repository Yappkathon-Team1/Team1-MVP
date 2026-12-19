import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { loadLive } from '@/lib/solo/live'
import './index.css'

// 점수는 화면 코드를 읽을 때 한 번 계산되므로, 최신 값을 먼저 받은 뒤 화면을 불러온다
await loadLive()
const { router } = await import('@/app/router')

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: 1 } } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
