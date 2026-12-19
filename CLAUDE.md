# 솔로 대피소 MVP — 에이전트 작업 규칙

PRD: https://github.com/Yappkathon-Team1/PROD_SPEC/blob/main/PRD.md (수정 중. 작업 시작 전에 해당 절을 다시 읽을 것)
보고는 한국어로.

## 주소
- 프론트: https://team1-mvp.vercel.app (Vercel, `main` 머지 시 자동 배포)
- 백엔드: Supabase 프로젝트 API https://pyvtmhntwdpqbudpybvy.supabase.co (`main` 머지 + `supabase/**` 변경 시 GitHub Actions로 자동 배포)

## 기술 스택

### 프론트엔드
| 영역 | 사용 | 위치 / 규칙 |
|---|---|---|
| 빌드·언어 | Vite 8 + React 19 + TypeScript | `@/` = `src/` |
| 스타일 | Tailwind CSS v4 (`@tailwindcss/vite`) | `src/index.css`, 폰트 Pretendard |
| UI | Liquid Glass UI (shadcn@4.24.1로 설치) | `src/components/liquid-glass/`. **엔진/부품 파일 수정 금지**, props·className으로만 조정 |
| 아이콘 | `@hugeicons/react` + `@hugeicons/core-free-icons` | |
| 라우팅 | React Router | `src/app/router.tsx` |
| 서버 상태 | TanStack Query | `src/lib/api/hooks.ts` |
| 기기 저장 | localStorage 스토어 | `src/lib/store` (프로필/날짜·시간/찜/코스 사용량/질문 답). 로그인 없음, 기기별 익명 ID |
| 린트 | oxlint | `npm run lint` |
| 배포 | Vercel (Hobby) | SPA rewrite: `vercel.json`, 환경변수는 Vercel에 등록됨 |

- 유리는 누르는 부품(버튼·탭·입력)과 추천 장소 카드에만. 칩·순위 줄·결과 블록·시트는 일반 요소 (PRD 4.2)
- API가 아직 없으면 `VITE_USE_MOCK=true`로 `src/mocks/*.json` 사용

### 백엔드
| 영역 | 사용 | 위치 / 규칙 |
|---|---|---|
| DB | Supabase Postgres (Seoul, Free) | RLS 켜짐. 익명은 insert·RPC만 가능 |
| DB 접근 | `@supabase/supabase-js` | `src/lib/supabase.ts` (`trackView`, `getViewCounts`, `logCourseUsage`) |
| 서버 로직 | Supabase RPC (SQL 함수), Edge Functions | 현재 RPC: `track_view`, `view_counts` |
| 스키마 변경 | Supabase CLI 마이그레이션 | `supabase/migrations/<YYYYMMDDHHMMSS>_<이름>.sql` **새 파일로만** 추가. 기존 파일·대시보드 직접 수정 금지 |
| 배포 | GitHub Actions | `.github/workflows/deploy-supabase.yml` (`supabase db push` + functions 배포) |
| CI | GitHub Actions | `.github/workflows/ci.yml` (PR마다 `npm run build`) |

- 비밀 키(OpenAI, Supabase secret 키, DB 비밀번호)는 Supabase secrets에만. 프론트 코드·`.env`에 넣지 말 것. 프론트에서 AI 직접 호출 금지
- `.env`는 커밋 금지. 키 목록은 `.env.example`

## 작업 단위
- 작업 = GitHub 이슈 1개 = 워크트리 1개 = PR 1개. 목록과 순서는 `docs/TASKS.md`
- 브랜치 `feat/<이슈번호>-<이름>`, PR 본문에 `Closes #번호`

## 소유 범위 (워크트리끼리 충돌 방지)
| 이슈 | 소유 폴더 | 공용 파일 수정 |
|---|---|---|
| #10 온보딩 | `src/features/onboarding/**` | 금지 |
| #11 홈 날짜·시간 | `src/features/home/HomePage.tsx`, `src/features/home/datetime/**` | 금지 |
| #12 추천 카드 | `src/features/home/recommend/**` | 금지 |
| #13 순위 | `src/features/home/ranking/**` | 금지 |
| #14 검색 | `src/features/search/**` | 금지 |
| #15 질문 | `src/features/course/questions/**`, `CourseQuestionsPage.tsx` | 금지 |
| #16 결과 | `src/features/course/result/**`, `CourseLoadingPage.tsx`, `CourseResultPage.tsx` | 금지 |
| #17 결제 | `src/features/paywall/**` | 금지 |
| #18 프로필 | `src/features/profile/**` | 금지 |
| #2~#9 백엔드·데이터 | `supabase/**`, `scripts/**` | 금지 |

- 공용(`src/lib/**`, `src/components/common/**`, `src/app/**`)이 꼭 바뀌어야 하면 **직접 고치지 말고** 보고에 "공용 변경 요청"으로 적는다. 통합 담당이 main에서 반영
- 새 공용 컴포넌트가 필요하면 우선 자기 feature 폴더 안에 만든다
- 커밋 전 `npm run build` 통과 필수

## API 계약
- 호출은 `src/lib/api/hooks.ts`의 훅만 쓴다: `useRanking`, `useRecommend`, `useJudge`, `useSearchPlaces`, `useNearby`, `useCourse`
- 응답 타입 `src/lib/api/types.ts`, enum·문구 `src/lib/constants.ts`, 예시 응답 `src/mocks/*.json`
- 서버 함수(RPC/Edge Function)가 아직 배포되지 않았으면 자동으로 mock을 쓴다. `VITE_USE_MOCK=true`면 항상 mock
- 백엔드는 이 계약대로 구현한다: RPC 이름·인자(`p_*`)는 `src/lib/api/endpoints.ts`와 같아야 한다
- 타입을 바꿔야 하면 직접 고치지 말고 「공용 변경 요청」으로 보고
