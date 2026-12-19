-- 눈치게임 서울 MVP: 프론트가 직접 쓰는 최소 테이블. 계산/AI는 FastAPI 서버 담당.
-- 보는 사람 수 (VW-1~6)
create table if not exists public.place_views (
  id bigint generated always as identity primary key,
  place_name text not null,
  anon_id uuid not null,
  viewed_at timestamptz not null default now()
);
create index if not exists place_views_recent_idx on public.place_views (place_name, viewed_at desc);

-- 코스 사용량 서버 백업 (PAY-7). 추가 정보 글/위치는 저장하지 않음 (Q4-4, Q3-8)
create table if not exists public.course_usage (
  id bigint generated always as identity primary key,
  anon_id uuid not null,
  first_place text,
  course_date date,
  created_at timestamptz not null default now()
);

alter table public.place_views enable row level security;
alter table public.course_usage enable row level security;
-- 익명 insert만 허용, 직접 select 금지(집계는 RPC로만)
create policy "anon insert views" on public.place_views for insert to anon with check (true);
create policy "anon insert usage" on public.course_usage for insert to anon with check (true);
grant insert on public.place_views, public.course_usage to anon;

-- 같은 기기는 10분에 한 번만 기록
create or replace function public.track_view(p_place text, p_anon uuid)
returns void language sql security definer set search_path = public as $$
  insert into place_views (place_name, anon_id)
  select p_place, p_anon
  where not exists (
    select 1 from place_views
    where place_name = p_place and anon_id = p_anon and viewed_at > now() - interval '10 minutes'
  );
$$;

-- 최근 10분 고유 기기 수
create or replace function public.view_counts(p_places text[])
returns table (place_name text, viewers int) language sql stable security definer set search_path = public as $$
  select v.place_name, count(distinct v.anon_id)::int
  from place_views v
  where v.place_name = any(p_places) and v.viewed_at > now() - interval '10 minutes'
  group by v.place_name;
$$;
grant execute on function public.track_view(text, uuid), public.view_counts(text[]) to anon;
