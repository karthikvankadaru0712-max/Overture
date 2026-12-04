-- 0001_profiles.sql
-- Phase 3–5: authentication support + the profiles table.
-- Run this in the Supabase SQL editor, or via `supabase db push` if you're
-- using the Supabase CLI with this repo's supabase/ directory linked.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null unique references auth.users (id) on delete cascade,
  full_name           text,
  email               text,
  phone               text,
  location            text,
  linkedin_url        text,
  github_url          text,
  portfolio_url       text,
  leetcode_url        text,
  hackerrank_url      text,
  career_summary      text,
  onboarding_completed boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists idx_profiles_user_id on public.profiles (user_id);

-- Keep updated_at current on every write.
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create an empty profile row the moment someone signs up, so
-- onboarding always has a row to update rather than needing to insert one.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (user_id, email)
  values (new.id, new.email)
  on conflict (user_id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security: a user may only ever see or modify their own row.
-- The backend's service-role key bypasses this by design (see
-- backend/app/database/supabase.py) — RLS is the real boundary for any
-- future direct-from-browser Supabase queries, and defense in depth
-- alongside the backend's own user_id scoping.
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
