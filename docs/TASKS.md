# 병렬 작업 목록 (PRD 2026-12-19 최신본 기준)

각 작업 = Orca 워크트리 1개. 소유 폴더 밖은 건드리지 않는다(AGENTS.md). 우선순위 P0만.

## A. 홈 — `wt/home` (src/features/home)
- 날짜·시간 한 줄 + 아래 시트(날짜 칩 7개, 캘린더, 시간대 칩 6개) → `selectionStore` (RK-1~9)
- 추천 장소 카드: `useRecommend` + `placePhoto()` + GlassCard, 「코스 보기」 GlassButton → `draftStore.place` 세팅 후 `/course/questions/1` (5.7)
- 순위 리스트: 칩 6개(`RANK_CHIPS`) + `useRanking` 10줄, 찜 하트(`toggleFavorite`, 줄 클릭과 분리 FV-4), 보는 사람 수(`getViewCounts`, 5명 미만 숨김), 교보 칩 안내 문구(KB-6)
- 검색 플로팅 버튼(GlassButton 아이콘, 우하단 고정, 리스트 하단 여백 AN-6)

## B. 검색 — `wt/search` (src/features/search)
- 전체 화면, 자동 포커스, `usePlaces()` 121곳 자동완성 + 별칭(AN-2/3), 결과 없음 시 비슷한 3곳(AN-4)
- 「아직 못 정했어요」 줄(AN-10), 남은 무료 횟수 표시(PAY-6), 닫기(AN-9)
- 무료 2회 소진이면 질문 대신 `/paywall` (PAY-2)

## C. 코스 질문 1~4 — `wt/course-questions`
- 상단 회색 「30대 · 남성 기준」(ON-5), 질문1 위에 무료 횟수(PAY-6)
- Q1 커플 내성, Q2 하고 싶은 것 6칸, Q3 날짜(캘린더)+시간대+장소 보기 4개(위치 권한, 가까운 3곳 / 실패 시 쾌적 상위 3곳, Q3-1~8), Q4 추가 정보 200자 + 안내 문구
- 답은 `draftStore`, 마지막 Q1·Q2는 `courseStore.lastTolerance/lastPurpose`

## D. 코스 결과 — `wt/course-result`
- 짜는 중 화면(1.5~8초, 문구 순환, 5.2.3)
- 결과: 코스 칸 1~3개 + 시작 시간 제안 + 코스 안의 가게(잠김/열림) + 근거 블록(판정·커플 밀도·기 빨림·덜 붐비는 시간·또래/이성·혼밥·대신 여기·공유 한 줄·근거) (5.2.4, CR-1~9)
- 서버 `/course/ai` 나오기 전까지: `api.judge()` + mock으로 근거 블록부터. 코스 칸은 `judge.course`로 임시 표시
- 받은 코스 1회 기록: `courseStore.used` + `logCourseUsage()`

## E. 결제·프로필·온보딩 — `wt/paywall-profile`
- 결제 유도: 받은 코스 2개, 열리는 것 2가지, 가격(미정), GlassActionButton → `courseStore.paid = true`(시연용 표시) + sweepPage (5.5)
- 프로필: 나이대·성별·외로우신가요 수정, 찜한 장소 목록 (ON-6, FV-2)
- 온보딩 화면 다듬기(최소 동작 버전은 이미 있음)

## S. 서버 (FastAPI, 서버 담당) — 이 레포 밖
- `GET /course/ai` (계약: `src/lib/api/types.ts` CourseRequest/CourseResponse), OpenAI + 후보 추리기(8.3) + 검사(8.4) + 계산식 코스 폴백(8.5)
- 질문2 purpose enum 확정(`food|activity|meet_fast|meet_slow|culture|any` 제안), tolerance 계수 k 반영(7.3)
- CORS에 Vercel 도메인 허용

## 통합 (main)
- 공용 변경 요청 반영, Vercel 배포, 시연 동선 점검
