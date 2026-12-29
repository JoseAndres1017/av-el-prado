-- Ejecuta esto en el SQL Editor de tu proyecto en Supabase
create table if not exists public.team_members (
  id text primary key,
  name text not null,
  av_priority int not null default 2, -- 1: baja, 2: normal, 3: alta
  plat_priority int not null default 2,
  active boolean not null default true,
  absent_dates jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.affinities (
  id uuid primary key default gen_random_uuid(),
  member_a text not null references public.team_members(id) on delete cascade,
  member_b text not null references public.team_members(id) on delete cascade,
  type text not null check (type in ('prefer', 'avoid')),
  created_at timestamptz default now()
);

create table if not exists public.schedule_entries (
  id text primary key, -- ej: 2026-01-03
  date text not null,  -- YYYY-MM-DD
  day_label text not null,
  av jsonb not null default '[]'::jsonb,
  plat jsonb not null default '[]'::jsonb,
  rest jsonb not null default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists public.guidelines (
  id text primary key,
  category text not null check (category in ('av', 'plat')),
  title text not null,
  detail text not null,
  done boolean not null default false,
  sort_order int not null default 0
);

-- Habilitar RLS con politicas abiertas para uso rapido interno
alter table public.team_members enable row level security;
alter table public.affinities enable row level security;
alter table public.schedule_entries enable row level security;
alter table public.guidelines enable row level security;

drop policy if exists "allow_all_team" on public.team_members;
create policy "allow_all_team" on public.team_members for all using (true) with check (true);

drop policy if exists "allow_all_affinities" on public.affinities;
create policy "allow_all_affinities" on public.affinities for all using (true) with check (true);

drop policy if exists "allow_all_schedule" on public.schedule_entries;
create policy "allow_all_schedule" on public.schedule_entries for all using (true) with check (true);

drop policy if exists "allow_all_guidelines" on public.guidelines;
create policy "allow_all_guidelines" on public.guidelines for all using (true) with check (true);
