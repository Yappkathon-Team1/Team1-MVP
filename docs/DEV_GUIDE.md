# 눈치게임 서울 개발 가이드 (팀 공유용)

> 최종 정리: 2026-12-19 (얍커톤 당일). 바뀌면 이 문서를 같이 고쳐 주세요.

## 1. 주소

| 구분 | URL | 비고 |
|---|---|---|
| **프론트** | https://team1-mvp.vercel.app | `main`에 머지되면 Vercel이 자동 배포 |
| **백엔드** | Supabase 프로젝트 API: https://pyvtmhntwdpqbudpybvy.supabase.co | 대시보드 접근·공유 값은 6장 |

## 2. 아키텍처

```
[브라우저: React 앱 @ Vercel]
   ├─ Supabase (Postgres, Edge Functions)   ← 백엔드
   └─ localStorage                          ← 프로필, 날짜·시간, 찜, 무료 횟수, 질문 답
```

- AI(OpenAI) 등 비밀 키는 서버 쪽(Supabase secrets)에만 둔다. 프론트에서 AI를 직접 부르지 않는다.
- 로그인 없음. 기기마다 익명 ID(`localStorage`의 `nc:anon-id`).

## 3. 기술 스택

### 프론트엔드
| 영역 | 사용 | 메모 |
|---|---|---|
| 빌드·언어 | Vite 8 + React 19 + TypeScript | `@/` = `src/` |
| 스타일 | Tailwind CSS v4 | `src/index.css`, 폰트 Pretendard |
| UI 라이브러리 | Liquid Glass UI (v3.4 베타) | `src/components/liquid-glass/`. **파일 수정 금지**, props·className으로만 조정 |
| 아이콘 | Hugeicons (`@hugeicons/react`, `@hugeicons/core-free-icons`) | |
| 라우팅 | React Router | `src/app/router.tsx` |
| 서버 상태 | TanStack Query | `src/lib/api/hooks.ts` |
| 기기 저장 | localStorage | `src/lib/store` |
| 린트 | oxlint | `npm run lint` |
| 배포 | Vercel (Hobby) | SPA rewrite: `vercel.json` |

### 백엔드
| 영역 | 사용 | 메모 |
|---|---|---|
| DB | Supabase Postgres (Seoul, Free) | RLS 켜짐 |
| DB 클라이언트 | `@supabase/supabase-js` | `src/lib/supabase.ts` |
| 서버 로직 | Supabase RPC, Edge Functions | |
| 스키마 관리 | Supabase CLI 마이그레이션 | `supabase/migrations/` |
| 배포·CI | GitHub Actions | `.github/workflows/` |

### 협업 도구
| 영역 | 사용 | 메모 |
|---|---|---|
| 병렬 개발 | Orca (워크트리) | `orca.yaml` |
| AI 에이전트 지침 | `AGENTS.md` = `CLAUDE.md` | 스택·소유 범위·규칙 |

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
- API가 아직 없으면 `.env`에서 `VITE_USE_MOCK=true` → `src/mocks/*.json` 사용

### 환경 변수 (`.env`, Git 추적 안 함)

`.env`는 커밋하지 않습니다. `.env.example`을 복사하고 값은 팀 채널에서 공유받으세요.

| 키 | 용도 |
|---|---|
| `VITE_API_BASE_URL` | 데이터 API 주소 (팀 채널 공유) |
| `VITE_SUPABASE_URL` | Supabase 프로젝트 주소 |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase 공개용 키 |
| `VITE_USE_MOCK` | `true`면 mock 사용 |

- 배포본은 Vercel 프로젝트의 Environment Variables(Production/Preview/Development)에 같은 키가 등록되어 있습니다.
- Orca 새 워크트리에는 `.worktreeinclude` 설정으로 메인 체크아웃의 `.env`가 자동 복사됩니다.
- OpenAI 키, Supabase secret 키, DB 비밀번호는 `.env`에도 넣지 마세요. Supabase secrets에만 둡니다.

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

## 6. Supabase 접근

### 대시보드 들어가기
1. 메일로 온 Supabase 초대(조직 **Yappkathon-Team1**)를 수락한다. 초대받은 메일 주소로 로그인해야 보입니다.
2. 프로젝트 대시보드: https://supabase.com/dashboard/project/pyvtmhntwdpqbudpybvy
3. 권한은 **Developer**입니다. 데이터·Edge Functions 등 프로젝트 내용은 다룰 수 있고(삭제 포함, 조심!), 프로젝트 설정 변경·삭제는 안 됩니다. 멤버 추가·설정 변경은 재영(Owner)에게 요청하세요.

| 보는 곳 | 메뉴 |
|---|---|
| 테이블 데이터 | Table Editor (`place_views`, `course_usage`) |
| API 주소·공개용 키 | Project Settings → API Keys / Data API |
| Edge Functions 로그 | Edge Functions → 함수 → Logs |
| DB 로그·에러 | Logs |

| 멤버 (GitHub) | 역할 |
|---|---|
| yim0327 (재영) | Owner |
| baeks0414 | Developer |
| NeoSelf1 | Developer |
| sozerong | Developer |

초대는 각자 알려준 개인 메일로 보냈습니다 (공개 레포라 주소는 적지 않음).

초대 메일이 안 보이면 스팸함 확인, 그래도 없으면 재영에게 재발송 요청.

### 팀에 공유하는 값 (팀 채널로, 레포에는 넣지 않음)
| 값 | 어디에 | 공유 범위 |
|---|---|---|
| Project URL `https://pyvtmhntwdpqbudpybvy.supabase.co` | `.env` → `VITE_SUPABASE_URL` | 팀 전체 (공개돼도 됨) |
| Publishable key (`sb_publishable_...`) | `.env` → `VITE_SUPABASE_PUBLISHABLE_KEY` | 팀 전체 (배포 JS에 들어가는 공개용 키. RLS가 보호) |
| Project ref `pyvtmhntwdpqbudpybvy` | CLI `link` 할 때 | 팀 전체 |

**공유·커밋 금지**: Secret key(`sb_secret_...`), `service_role` 키, DB 비밀번호, 개인 액세스 토큰. 필요한 서버 비밀값은 대시보드의 Edge Functions → Secrets에만 넣습니다.

### CLI (선택, Edge Function·마이그레이션 작업할 때만)
```bash
npx supabase login
npx supabase link --project-ref pyvtmhntwdpqbudpybvy
npx supabase migration new <이름>      # supabase/migrations/ 에 새 파일 생성
npx supabase functions new <이름>      # supabase/functions/<이름>/index.ts
```
- 원격 DB에 직접 `db push`·`functions deploy` 하지 마세요. PR을 `main`에 머지하면 GitHub Actions가 배포합니다 (5장).
- 대시보드 SQL 편집기로 스키마를 바꾸지 마세요. 조회(SELECT)만.

## 7. Supabase 현재 스키마

| 객체 | 용도 | 프론트 함수 |
|---|---|---|
| `place_views` 테이블 | 장소 조회 기록 (VW-1~6) | `trackView(placeName)` |
| `course_usage` 테이블 | 코스 받은 기록 서버 백업 (PAY-7) | `logCourseUsage(firstPlace, date)` |
| `track_view(p_place, p_anon)` RPC | 같은 기기는 10분에 1번만 기록 | |
| `view_counts(p_places)` RPC | 최근 10분 고유 기기 수 | `getViewCounts(names)` → 5명 미만은 화면에서 숨김 |

- RLS 켜져 있음. 익명은 insert와 RPC 호출만 가능하고, 테이블 직접 조회는 막혀 있음.
- 추가 정보 글(질문 4)과 위치 좌표는 **저장하지 않음** (Q3-8, Q4-4).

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
    api/          API 클라이언트, 타입, React Query 훅
    store/        localStorage 스토어 (profile, selection, favorite, course, draft)
    constants.ts  칩·시간대·enum·문구 매핑
    supabase.ts   조회수·사용 기록
    photos.ts     장소 사진 URL
  mocks/          API 응답 예시 (mock)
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

- 질문 2 선택지 값, 질문 1 「적당히만」 유지 여부 (PRD 미결 24)
- 결제 가격·상품 형태 (PRD 미결 2). 시연은 결제 버튼 → 시연용 열림
- 장소 사진 저해상도 9곳 교체 (PRD 미결 18)
