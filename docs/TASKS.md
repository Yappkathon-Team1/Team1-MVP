# 병렬 작업 목록 (PRD 「솔로 대피소」 2026-12-19 기준)

작업 단위 = GitHub 이슈 1개 = Orca 워크트리 1개 = PR 1개. 이슈: https://github.com/Yappkathon-Team1/Team1-MVP/issues

- 브랜치 이름: `feat/<이슈번호>-<짧은이름>` (예: `feat/11-home-datetime`)
- PR 본문에 `Closes #번호`
- 소유 폴더 밖은 건드리지 않는다 (AGENTS.md). 공용 변경은 PR에 「공용 변경 요청」으로 적는다

## 순서

```
#1 공용 계약 ──┬─▶ FE: #10 #11 #12 #13 #14 #15 #16 #17 #18 (mock으로 바로 시작)
              └─▶ BE: #2 스키마 ─▶ #3 데이터 적재
                                ├▶ #4 get_judge ─▶ #5 get_ranking, #6 추천·검색·가까운 곳, #7 코스 Edge Function
                                ├▶ #8 문구
                                └▶ #9 시연용 가게
모두 ─▶ #19 시연 동선 점검
```

FE는 서버 함수가 아직 없어도 `src/mocks/*.json`으로 자동 대체되므로(`src/lib/api/client.ts`) #1 머지 직후부터 병렬로 진행한다.

## 이슈 목록

| # | 영역 | 작업 | 소유 폴더 | 우선 |
|---|---|---|---|---|
| 1 | 공용 | PRD 반영: 서비스명·상수·API 계약 | `src/lib`, `src/app`, docs | P0 |
| 2 | BE | Supabase 스키마 (places, place_slots, kyobo_branches, shops, rank_lines) | `supabase/migrations` | P0 |
| 3 | data | 121곳 데이터 적재 | `supabase/seed`, `scripts` | P0 |
| 4 | BE | 계산 RPC `get_judge` (솔로 쾌적·판정·근거 블록) | `supabase/migrations` | P0 |
| 5 | BE | 순위 RPC `get_ranking` (칩 6개 + 교보) | `supabase/migrations` | P0 |
| 6 | BE | `get_recommend`, `search_places`, `nearby_places` | `supabase/migrations` | P0 |
| 7 | BE | 코스 Edge Function (후보·AI·검사·폴백) | `supabase/functions/course` | P0 |
| 8 | BE | 순위 문구 생성 + 문구 틀 | `supabase/functions`, `scripts` | P1 |
| 9 | data | 시연용 가게 수집 | `supabase/seed` | P1 |
| 10 | FE | 온보딩 | `src/features/onboarding` | P0 |
| 11 | FE | 홈 ① 상단바 + 날짜·시간 시트 | `src/features/home/datetime` | P0 |
| 12 | FE | 홈 ② 추천 장소 카드 | `src/features/home/recommend` | P0 |
| 13 | FE | 홈 ③ 순위 리스트 + 찜 + 보는 사람 수 + 검색 버튼 | `src/features/home/ranking` | P0 |
| 14 | FE | 검색 화면 | `src/features/search` | P0 |
| 15 | FE | 코스 질문 1~4 | `src/features/course/questions` | P0 |
| 16 | FE | 코스 짜는 중 + 결과 | `src/features/course/result` | P0 |
| 17 | FE | 결제 유도 + 시연용 열림 | `src/features/paywall` | P0 |
| 18 | FE | 프로필 + 찜 | `src/features/profile` | P1 |
| 19 | 공용 | 시연 동선 점검 + 배포 | 전체 | P0 |

홈(#11~#13)은 한 화면이라 `src/features/home/HomePage.tsx`는 #11이 만들고, #12·#13은 각자 폴더의 컴포넌트만 export 한다. HomePage에 끼우는 한 줄은 PR에 적어 두면 통합 담당이 넣는다.
