# 눈치게임 서울 개발 가이드 (팀 공유용)

> 최종 정리: 2026-12-19 (얍커톤 당일). 바뀌면 이 문서를 같이 고쳐 주세요.

## 1. 한눈에 보는 주소

| 용도 | URL | 비고 |
|---|---|---|
| **서비스 (프론트, 배포본)** | https://team1-mvp.vercel.app | `main`에 머지되면 Vercel이 자동 배포 |
| 계산·AI 서버 (FastAPI) | https://solo-christmas-ns58.onrender.com | 순위·판정·추천 등 숫자는 전부 여기서 계산 |
| 서버 API 문서 (Swagger) | https://solo-christmas-ns58.onrender.com/docs | 파라미터 enum 확인은 여기서 |
| Supabase 프로젝트 API | https://pyvtmhntwdpqbudpybvy.supabase.co | 보는 사람 수, 코스 사용 기록 |
| Supabase 대시보드 | https://supabase.com/dashboard/project/pyvtmhntwdpqbudpybvy | 리전: Seoul (ap-northeast-2), Free 플랜 |
| 프론트 레포 | https://github.com/Yappkathon-Team1/Team1-MVP | Public (Vercel Hobby 배포 조건) |
| PRD | https://github.com/Yappkathon-Team1/PROD_SPEC/blob/main/PRD.md | Private, 계속 수정 중. 작업 전 해당 절 다시 읽기 |
| 장소 사진 원본 | PROD_SPEC `photos/` | 121곳. 앱에서는 서울시 원본 URL을 그대로 씀 |
| GitHub Actions | https://github.com/Yappkathon-Team1/Team1-MVP/actions | CI, Supabase 배포 결과 |
| Vercel 프로젝트 | https://vercel.com/jaeyeong-im/team1-mvp | 대시보드는 재영 계정(Hobby) |

## 2. 아키텍처

```
[브라우저: React 앱 @ Vercel]
   ├─ GET  solo-christmas API (Render, FastAPI)  ← 점수·판정·순위·추천·코스(AI)
   ├─ RPC  Supabase (Postgres)                   ← 보는 사람 수, 코스 사용 기록
   └─ localStorage                               ← 프로필, 날짜·시간, 찜, 무료 횟수, 질문 답
```

- **숫자는 서버 계산값만 화면에 쓴다.** 프론트에서 점수·판정을 계산하지 않는다 (PRD 7·8장).
- **AI(OpenAI) 키는 서버에만.** 프론트에서 AI를 직접 부르지 않는다.
- 로그인 없음. 기기마다 익명 ID(`localStorage`의 `nc:anon-id`).
- 서버 CORS는 `*` 허용 확인됨.

## 3. 기술 스택

| 영역 | 사용 | 메모 |
|---|---|---|
| 프레임워크 | Vite 8 + React 19 + TypeScript | `@/` = `src/` |
| 스타일 | Tailwind CSS v4 | `src/index.css`, 폰트 Pretendard |
| UI 라이브러리 | Liquid Glass UI (v3.4 베타) | `src/components/liquid-glass/`. **파일 수정 금지**, props·className으로만 조정 |
| 아이콘 | Hugeicons (`@hugeicons/react`, `@hugeicons/core-free-icons`) | |
| 라우팅 | React Router | `src/app/router.tsx` |
| 서버 상태 | TanStack Query | `src/lib/api/hooks.ts` |
| DB 클라이언트 | `@supabase/supabase-js` | `src/lib/supabase.ts` |
| 프론트 배포 | Vercel (Hobby) | SPA rewrite: `vercel.json` |
| DB·백엔드 보조 | Supabase (Postgres, Edge Functions) | |
| 계산·AI 서버 | FastAPI on Render | 서버 담당 레포 별도 |
| 병렬 개발 | Orca (워크트리) | `orca.yaml` |

### Liquid Glass 사용 규칙 (PRD 4.2 요약)
- 유리는 **누르는 부품**(버튼·탭·입력)과 **추천 장소 카드**에만.
- 칩, 순위 줄, 결과 블록, 시트, 캘린더는 **일반 요소**.
- 화면에서 가장 중요한 동작 하나에만 `GlassActionButton` (결제 버튼).
- 실측 / 예측 / 추정 / AI 추천 / AI 문장 표시는 **일반 글자** (`KindLabel`).

## 4. 로컬 개발

```bash
git clone https://github.com/Yappkathon-Team1/Team1-MVP.git
cd Team1-MVP
cp .env.example .env   # 값은 팀 채널에서 받아 채우기
npm install
npm run dev
```

- 개발 서버: http://localhost:5173
- 빌드 확인: `npm run build` (PR 올리기 전 필수, CI도 같은 걸 돌림)
- 서버가 느리거나 엔드포인트가 아직 없으면 `.env`에서 `VITE_USE_MOCK=true` → `src/mocks/*.json`(실제 응답 스냅샷) 사용
- Render 무료 인스턴스라 한동안 요청이 없으면 첫 응답이 느릴 수 있음

### 환경 변수 (`.env`, Git 추적 안 함)

`.env`는 커밋하지 않습니다. `.env.example`을 복사하고 값은 팀 채널에서 공유받으세요.

| 키 | 용도 |
|---|---|
| `VITE_API_BASE_URL` | 계산·AI 서버 주소 |
| `VITE_SUPABASE_URL` | Supabase 프로젝트 주소 |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase 공개용 키 |
| `VITE_USE_MOCK` | `true`면 mock 사용 |

- 배포본은 Vercel 프로젝트의 Environment Variables(Production/Preview/Development)에 같은 키가 등록되어 있습니다.
- Orca 새 워크트리에는 `.worktreeinclude` 설정으로 메인 체크아웃의 `.env`가 자동 복사됩니다.
- OpenAI 키, Supabase secret 키, DB 비밀번호는 `.env`에도 넣지 마세요. 서버·Supabase secrets에만 둡니다.

## 5. 배포 플로우

| 트리거 | 하는 일 | 어디서 확인 |
|---|---|---|
| PR 생성·업데이트 | **CI**: `npm ci && npm run build` | PR 체크 / Actions |
| PR 생성·업데이트 | Vercel **Preview 배포** (PR 댓글에 미리보기 URL) | PR / Vercel |
| `main` 머지 | Vercel **Production 배포** → https://team1-mvp.vercel.app | Vercel Deployments |
| `main` 머지 + `supabase/**` 변경 | **Deploy Supabase**: `supabase db push` + Edge Functions 배포 | Actions → Deploy Supabase |

- 워크플로 파일: `.github/workflows/ci.yml`, `.github/workflows/deploy-supabase.yml`
- Supabase 배포 토큰: 레포 시크릿 `SUPABASE_ACCESS_TOKEN` (이 프로젝트 전용, **2026-12-26 만료**). 만료되면 재영에게 요청.

### DB 스키마를 바꿀 때
1. `supabase/migrations/<YYYYMMDDHHMMSS>_<이름>.sql` 새 파일 추가 (기존 파일 수정 금지)
2. PR → 머지하면 자동 적용
3. 대시보드 SQL 편집기에서 직접 고치지 마세요. 마이그레이션 이력과 어긋나 자동 배포가 깨집니다.

## 6. Supabase 현재 스키마

| 객체 | 용도 | 프론트 함수 |
|---|---|---|
| `place_views` 테이블 | 장소 조회 기록 (VW-1~6) | `trackView(placeName)` |
| `course_usage` 테이블 | 코스 받은 기록 서버 백업 (PAY-7) | `logCourseUsage(firstPlace, date)` |
| `track_view(p_place, p_anon)` RPC | 같은 기기는 10분에 1번만 기록 | |
| `view_counts(p_places)` RPC | 최근 10분 고유 기기 수 | `getViewCounts(names)` → 5명 미만은 화면에서 숨김 |

- RLS 켜져 있음. 익명은 insert와 RPC 호출만 가능하고, 테이블 직접 조회는 막혀 있음.
- 추가 정보 글(질문 4)과 위치 좌표는 **저장하지 않음** (Q3-8, Q4-4).

## 7. 서버 API 요약 (solo-christmas)

| 엔드포인트 | 용도 | 주요 파라미터 |
|---|---|---|
| `GET /ranking` | 순위 칩 6개 | `chip`=`shelter\|calm\|meet\|solo_meal\|hidden\|kyobo`, `date`, `hour`, `sex`, `limit` |
| `GET /recommend` | 추천 장소 카드 1곳 | `date`, `hour`, `age`, `interest` |
| `GET /judge` | 장소 1곳 판정 + 근거 블록 전체 | `q`, `date`, `hour`, `purpose`, `tolerance`=`any\|some\|none`, `age`, `sex`=`M\|F\|N` |
| `GET /analyze` | 장소 1곳 실시간 값 (121곳 밖이면 404 + 메시지) | `q` |
| `GET /places` | 121곳 목록 (자동완성용) | `gu`, `concept`, `limit` |
| `GET /course` | 이후 코스 (계산식) | `q`, `stops` |
| `GET /restaurants` | 식당 | `q`, `gu`, `max_price`, `limit` |
| `GET /course/ai` | **AI 코스 추천: 아직 없음** | 계약 제안: `src/lib/api/types.ts`의 `CourseRequest/CourseResponse` |

- 응답 타입: `src/lib/api/types.ts` / 실제 응답 예시: `src/mocks/*.json`
- 질문 2(하고 싶은 것) enum은 서버와 미확정. 프론트 제안값: `food|activity|meet_fast|meet_slow|culture|any` (`src/lib/constants.ts`)

## 8. 코드 구조

```
src/
  app/            라우터, 앱 셸 (공용)
  components/
    common/       Chip, KindLabel, Placeholder (공용)
    liquid-glass/ Liquid Glass UI (수정 금지)
  features/       화면별 폴더 (워크트리 소유 단위)
    onboarding/ home/ search/ course/ paywall/ profile/
  lib/
    api/          서버 클라이언트, 타입, React Query 훅
    store/        localStorage 스토어 (profile, selection, favorite, course, draft)
    constants.ts  칩·시간대·enum·문구 매핑
    supabase.ts   조회수·사용 기록
    photos.ts     장소 사진 URL
  mocks/          서버 실제 응답 스냅샷
  data/photos.json
supabase/migrations/  DB 마이그레이션
docs/TASKS.md         병렬 작업 목록
```

### 라우트

| 경로 | 화면 | PRD |
|---|---|---|
| `/onboarding` | 나이대·성별·외로우신가요 | 5.1 |
| `/` | 홈: 날짜·시간, 추천 카드, 순위, 검색 버튼 | 4.1, 5.3, 5.7 |
| `/search` | 장소 검색 | 5.2.1 |
| `/course/questions/:step` | 코스 질문 1~4 | 5.2.2 |
| `/course/loading` | 코스 짜는 중 | 5.2.3 |
| `/course/result` | 코스 + 근거 블록 | 5.2.4 |
| `/paywall` | 결제 유도 | 5.5 |
| `/profile` | 프로필·찜 | ON-6, FV-2 |

## 9. 협업 규칙

- **브랜치**: `main`은 직접 push 금지(기반 세팅 제외). 기능마다 브랜치 → PR → 머지.
- **소유 범위**: 각 워크트리는 자기 `src/features/<화면>/`만 수정. 공용(`src/lib`, `src/components/common`, `src/app`)이 바뀌어야 하면 PR 설명에 "공용 변경 요청"으로 적고 통합 담당이 반영. 자세한 표는 `AGENTS.md`.
- **작업 목록**: `docs/TASKS.md` (A 홈 / B 검색 / C 코스 질문 / D 코스 결과 / E 결제·프로필·온보딩 / S 서버)
- **AI 에이전트**: `AGENTS.md` = `CLAUDE.md`. 보고는 한국어로.
- **Orca**: 새 워크스페이스를 만들면 `npm install`이 자동으로 돌고 Agent·Dev 탭이 열림. 설치가 끝난 뒤 Dev 탭에서 `npm run dev`.

## 10. 미정 / 확인 필요

- AI 코스 엔드포인트(`/course/ai`) 계약 확정 (서버 담당)
- 질문 2 enum, 질문 1 「적당히만」 유지 여부 (PRD 미결 24)
- 결제 가격·상품 형태 (PRD 미결 2). 시연은 결제 버튼 → 시연용 열림
- 장소 사진 저해상도 9곳 교체 (PRD 미결 18)
