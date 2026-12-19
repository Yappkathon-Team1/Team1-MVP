# 눈치게임 서울 MVP — 에이전트 작업 규칙

PRD: https://github.com/Yappkathon-Team1/PROD_SPEC/blob/main/PRD.md (수정 중. 작업 시작 전에 해당 절을 다시 읽을 것)
보고는 한국어로.

## 스택
- Vite 8 + React 19 + TypeScript + Tailwind v4, `@/` = `src/`
- UI: Liquid Glass UI (`src/components/liquid-glass/`, shadcn@4.24.1로 설치). **엔진/부품 파일은 수정 금지**, props·className으로만 조정
  - 유리는 누르는 부품(버튼·탭·입력)과 추천 장소 카드에만. 칩·순위 줄·결과 블록·시트는 일반 요소 (PRD 4.2)
  - 아이콘: `@hugeicons/react` + `@hugeicons/core-free-icons`
- 데이터: `@tanstack/react-query` + `src/lib/api` (팀 서버 solo-christmas API, FastAPI on Render)
  - 숫자·판정·순위는 **서버 계산 값만** 표시. 프론트에서 점수 계산 금지
  - `VITE_USE_MOCK=true` 이면 `src/mocks/*.json`(실제 응답 스냅샷) 사용
- Supabase: 보는 사람 수(`trackView`, `getViewCounts`), 코스 사용 기록만. `src/lib/supabase.ts`
- 기기 저장: `src/lib/store` (프로필/날짜·시간/찜/코스 사용량/질문 답). 로그인 없음
- 배포: Vercel (SPA rewrite: `vercel.json`)

## 소유 범위 (워크트리끼리 충돌 방지)
| 워크트리 | 소유 폴더 | 공용 파일 수정 |
|---|---|---|
| wt/home | `src/features/home/**` | 금지 |
| wt/search | `src/features/search/**` | 금지 |
| wt/course-questions | `src/features/course/CourseQuestions*`, `course/questions/**` | 금지 |
| wt/course-result | `src/features/course/CourseResult*`, `CourseLoading*`, `course/result/**` | 금지 |
| wt/paywall-profile | `src/features/paywall/**`, `src/features/profile/**`, `src/features/onboarding/**` | 금지 |

- 공용(`src/lib/**`, `src/components/common/**`, `src/app/**`)이 꼭 바뀌어야 하면 **직접 고치지 말고** 보고에 "공용 변경 요청"으로 적는다. 통합 담당이 main에서 반영
- 새 공용 컴포넌트가 필요하면 우선 자기 feature 폴더 안에 만든다
- 커밋 전 `npm run build` 통과 필수

## 서버 계약
- 엔드포인트/enum: `src/lib/api/types.ts`, `src/lib/constants.ts`
- 코스 추천 AI 엔드포인트(`/course/ai`)는 아직 서버에 없음. `CourseRequest/CourseResponse` 계약으로 화면 먼저 만들고 mock으로 개발
- OpenAI 키는 서버에만. 프론트에서 AI 직접 호출 금지
