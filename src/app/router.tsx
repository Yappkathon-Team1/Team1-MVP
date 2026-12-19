import { createBrowserRouter, Navigate, Outlet } from 'react-router'
import { profileStore } from '@/lib/store'
import { AppShell } from './AppShell'
import OnboardingPage from '@/features/onboarding/OnboardingPage'
import HomePage from '@/features/home/HomePage'
import SearchPage from '@/features/search/SearchPage'
import CourseQuestionsPage from '@/features/course/CourseQuestionsPage'
import CourseLoadingPage from '@/features/course/CourseLoadingPage'
import CourseResultPage from '@/features/course/CourseResultPage'
import PaywallPage from '@/features/paywall/PaywallPage'
import ProfilePage from '@/features/profile/ProfilePage'

function RequireOnboarding() {
  return profileStore.get().onboarded ? <Outlet /> : <Navigate to="/onboarding" replace />
}

/** 라우트 = 화면 소유 단위. 각 feature 폴더는 한 워크트리가 맡는다 (AGENTS.md 참고) */
export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/onboarding', element: <OnboardingPage /> },
      {
        element: <RequireOnboarding />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/search', element: <SearchPage /> },
          { path: '/course/questions/:step', element: <CourseQuestionsPage /> }, // step 1~4
          { path: '/course/loading', element: <CourseLoadingPage /> },
          { path: '/course/result', element: <CourseResultPage /> },
          { path: '/paywall', element: <PaywallPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
