-- 솔로 대피소 데이터 계약 (이슈 #2). 계산 RPC(#4~#6)와 데이터 적재(#3)가 이 테이블을 본다.
-- 쓰기는 service role(적재 스크립트·Edge Function)만. anon은 조회 테이블 SELECT만.

-- 장소 121곳 (서울시 실시간 도시데이터 주요 장소)
create table if not exists public.places (
  name          text primary key,                 -- 서울시 장소명
  short_name    text not null,                    -- 화면용 짧은 이름
  gu            text,                             -- 자치구
  category      text not null check (category in ('인구밀집지역','공원','발달상권','관광특구','고궁·문화유산')),
  lat           double precision not null,
  lng           double precision not null,
  han_side      char(1) check (han_side in ('N','S')),   -- 한강 북/남 (7.6, 8.3)
  is_landmark   boolean not null default false,  -- 명소·산책 가능 (5.3.1, 7.8)
  is_date_spot  boolean not null default false,  -- 데이트 명소 30곳 (7.1)
  has_pay       boolean not null default false,  -- 결제 데이터 있는 80곳
  photo_url     text,
  photo_credit  text default '서울시 실시간 도시데이터',
  aliases       text[] not null default '{}'     -- 검색 별칭 (AN-3)
);

-- 장소 × 날짜 × 시간대 상태값 (5.2.6). 점수(솔로 쾌적·판정)는 RPC가 k로 계산
create table if not exists public.place_slots (
  place_name      text not null references public.places(name) on delete cascade,
  date            date not null,
  hour            smallint not null check (hour in (8,11,14,17,20,23)),
  level           smallint not null check (level between 1 and 4),  -- 여유1 보통2 약간 붐빔3 붐빔4
  kind            text not null check (kind in ('실측','예측','추정')),
  people_min      int,
  people_max      int,
  couple_index    numeric(5,1) not null,   -- 커플 비중 조건 점수 0~100 (7.1). 커플 밀도 = 이 값 × (0.4+0.2×level)
  young_share     numeric(5,1),            -- 20·30대 비중 %
  visitor_share   numeric(5,1),            -- 비상주(방문객) 비중 %
  male            numeric(5,1),            -- 남성 비율 %
  female          numeric(5,1),            -- 여성 비율 %
  ages            jsonb,                   -- {"10s":..,"20s":..,"30s":..,"40s":..,"50s":..,"60s":..} %
  demo_kind       text not null default '실측' check (demo_kind in ('실측','예측','추정')),  -- 성비·연령 값 종류 (주의 1: 최근 실측)
  date_pay_share  numeric(5,1),            -- 데이트 업종 결제 비중 % (80곳만)
  easy_meal_share numeric(5,1),            -- 혼밥 쉬운 업종 결제 비중 % (7.5)
  western_share   numeric(5,1),            -- 일식·중식·양식 결제 비중 % (7.5 한 단계 낮춤)
  pay_count       int,                     -- 결제 건수
  is_open         boolean not null default true,  -- 그 시간대 이용 가능
  measured_at     timestamptz,             -- 기준 시각
  primary key (place_name, date, hour)
);
create index if not exists place_slots_date_hour_idx on public.place_slots (date, hour);

-- 교보문고 지점 (5.4.3)
create table if not exists public.kyobo_branches (
  name        text primary key,            -- 예: 광화문점
  place_name  text references public.places(name),  -- 1km 넘으면 null (순위 제외)
  km          numeric(4,2),
  open_at     time not null,
  close_at    time not null
);

-- 코스 안의 가게 (5.6). 이름은 유료라 anon 직접 조회 금지, Edge Function(service role)만 읽는다
create table if not exists public.shops (
  id          bigint generated always as identity primary key,
  place_name  text not null references public.places(name) on delete cascade,
  name        text not null,
  category    text not null check (category in ('한식','일식','중식','양식','카페')),
  rating      numeric(2,1),
  solo_ok     boolean,
  source      text,                        -- 네이버 리뷰 / 인스타 등
  url         text
);
create index if not exists shops_place_idx on public.shops (place_name);

-- 미리 만든 순위 한 줄 문구 (8.2). sex: 인연 명당·교보는 성별마다 다름, 그 밖은 'N'
create table if not exists public.rank_lines (
  chip        text not null,
  place_name  text not null,
  date        date not null,
  hour        smallint not null,
  sex         char(1) not null default 'N',
  line        text not null,
  source      text not null default 'AI 문장' check (source in ('AI 문장','문구 틀')),
  primary key (chip, place_name, date, hour, sex)
);

alter table public.places         enable row level security;
alter table public.place_slots    enable row level security;
alter table public.kyobo_branches enable row level security;
alter table public.shops          enable row level security;
alter table public.rank_lines     enable row level security;

create policy "read places"   on public.places         for select to anon, authenticated using (true);
create policy "read slots"    on public.place_slots    for select to anon, authenticated using (true);
create policy "read kyobo"    on public.kyobo_branches for select to anon, authenticated using (true);
create policy "read lines"    on public.rank_lines     for select to anon, authenticated using (true);
grant select on public.places, public.place_slots, public.kyobo_branches, public.rank_lines to anon, authenticated;
revoke all on public.shops from anon, authenticated;
