-- ============================================
-- Full schema for HealthWeb (consolidated)
-- ============================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================
-- PROFILES (one-to-one with auth.users)
-- ============================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  dob date,
  date_of_birth date,
  phone text,
  address text,
  bio text,
  gender text,
  updated_at timestamptz default now()
);

-- Ensure all expected columns exist (if table was created earlier)
alter table public.profiles
  add column if not exists full_name text,
  add column if not exists avatar_url text,
  add column if not exists dob date,
  add column if not exists date_of_birth date,
  add column if not exists phone text,
  add column if not exists address text,
  add column if not exists bio text,
  add column if not exists gender text,
  add column if not exists updated_at timestamptz default now();

alter table public.profiles enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename  = 'profiles'
      and policyname = 'Profiles: users can manage own row'
  ) then
    create policy "Profiles: users can manage own row" on public.profiles
      using (auth.uid() = id) with check (auth.uid() = id);
  end if;
end$$;

-- ============================================
-- HEALTH RECORDS
-- ============================================
create table if not exists public.health_records (
  id serial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  weight_kg numeric check (weight_kg > 0),
  height_cm numeric check (height_cm > 0),
  blood_pressure text,
  recorded_at timestamptz default now()
);

alter table public.health_records enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename  = 'health_records'
      and policyname = 'Health Records: owner CRUD'
  ) then
    create policy "Health Records: owner CRUD" on public.health_records
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end$$;

-- ============================================
-- APPOINTMENTS
-- ============================================
create table if not exists public.appointments (
  id serial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  doctor text not null,
  appointment_time timestamptz not null,
  notes text,
  created_at timestamptz default now(),
  date_time timestamptz
);

alter table public.appointments
  add column if not exists date_time timestamptz;

alter table public.appointments enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename  = 'appointments'
      and policyname = 'Appointments: owner CRUD'
  ) then
    create policy "Appointments: owner CRUD" on public.appointments
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end$$;

-- ============================================
-- MEDICATIONS
-- ============================================
create table if not exists public.medications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  dosage text,
  schedule jsonb default '[]',
  history jsonb default '[]',
  last_taken timestamptz,
  notes text,
  instructions text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.medications
  add column if not exists schedule jsonb default '[]',
  add column if not exists history jsonb default '[]',
  add column if not exists last_taken timestamptz,
  add column if not exists notes text,
  add column if not exists instructions text,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

alter table public.medications enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename  = 'medications'
      and policyname = 'Medications: owner CRUD'
  ) then
    create policy "Medications: owner CRUD" on public.medications
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end$$;

-- ============================================
-- FAMILY MEMBERS
-- ============================================
create table if not exists public.family_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  relation text,
  created_at timestamptz default timezone('utc', now())
);

alter table public.family_members enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename  = 'family_members'
      and policyname = 'Family Members: owner CRUD'
  ) then
    create policy "Family Members: owner CRUD" on public.family_members
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end$$;

-- ============================================
-- COMMUNITY POSTS / EVENTS
-- (not currently used heavily, but kept for completeness)
-- ============================================
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz default timezone('utc', now())
);

alter table public.community_posts enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename  = 'community_posts'
      and policyname = 'Community Posts: owner CRUD'
  ) then
    create policy "Community Posts: owner CRUD" on public.community_posts
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end$$;

create table if not exists public.community_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  date date,
  created_at timestamptz default timezone('utc', now())
);

-- (you can add RLS here later if needed)

-- ============================================
-- HEALTH JOURNAL ENTRIES
-- ============================================
create table if not exists public.health_journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  blood_pressure_systolic integer,
  blood_pressure_diastolic integer,
  blood_sugar integer,
  temperature numeric,
  mood text,
  pain_level integer,
  notes text,
  created_at timestamptz default now()
);

alter table public.health_journal_entries enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename  = 'health_journal_entries'
      and policyname = 'Health Journal: owner CRUD'
  ) then
    create policy "Health Journal: owner CRUD" on public.health_journal_entries
      using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end$$;

-- ============================================
-- CONTENT TABLES: COURSES / EBOOKS / VIDEOS / QUIZZES
-- (global content, no per-user RLS by default)
-- ============================================
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  url text,
  created_at timestamptz default now()
);

create table if not exists public.ebooks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  url text,
  created_at timestamptz default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  url text,
  created_at timestamptz default now()
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  created_at timestamptz default now()
);