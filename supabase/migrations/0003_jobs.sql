-- 0003_jobs.sql
-- Phase 6–9: jobs + job_analysis tables.
-- Run after 0001 and 0002, in the Supabase SQL editor.

create table if not exists public.jobs (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  url               text,
  company           text,
  job_title         text,
  location          text,
  employment_type   text,
  description       text,
  source            text not null check (source in ('url', 'pasted', 'uploaded')),
  created_at        timestamptz not null default now()
);

create table if not exists public.job_analysis (
  id                        uuid primary key default gen_random_uuid(),
  job_id                    uuid not null unique references public.jobs (id) on delete cascade,
  required_skills           text[] default '{}',
  preferred_skills          text[] default '{}',
  responsibilities          text[] default '{}',
  education_requirements    text[] default '{}',
  experience_requirements   text[] default '{}',
  keywords                  text[] default '{}',
  match_score               int,
  analysis_json             jsonb not null default '{}',
  created_at                timestamptz not null default now()
);

create index if not exists idx_jobs_user_id on public.jobs (user_id);
create index if not exists idx_job_analysis_job_id on public.job_analysis (job_id);

alter table public.jobs enable row level security;
alter table public.job_analysis enable row level security;

drop policy if exists "jobs_select_own" on public.jobs;
create policy "jobs_select_own" on public.jobs for select using (auth.uid() = user_id);

drop policy if exists "jobs_insert_own" on public.jobs;
create policy "jobs_insert_own" on public.jobs for insert with check (auth.uid() = user_id);

drop policy if exists "jobs_update_own" on public.jobs;
create policy "jobs_update_own" on public.jobs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "jobs_delete_own" on public.jobs;
create policy "jobs_delete_own" on public.jobs for delete using (auth.uid() = user_id);

-- job_analysis has no user_id column directly — it's scoped through the
-- parent job, so policies check ownership via a subquery on jobs.
drop policy if exists "job_analysis_select_own" on public.job_analysis;
create policy "job_analysis_select_own"
  on public.job_analysis for select
  using (exists (select 1 from public.jobs j where j.id = job_id and j.user_id = auth.uid()));

drop policy if exists "job_analysis_insert_own" on public.job_analysis;
create policy "job_analysis_insert_own"
  on public.job_analysis for insert
  with check (exists (select 1 from public.jobs j where j.id = job_id and j.user_id = auth.uid()));

drop policy if exists "job_analysis_update_own" on public.job_analysis;
create policy "job_analysis_update_own"
  on public.job_analysis for update
  using (exists (select 1 from public.jobs j where j.id = job_id and j.user_id = auth.uid()));
