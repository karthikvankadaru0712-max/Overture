-- 0002_profile_details.sql
-- Phase 5: education, skills, projects, experience, certifications.
-- Run after 0001_profiles.sql, in the Supabase SQL editor.

create table if not exists public.education (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  institution       text not null,
  degree            text,
  branch            text,
  start_year        int,
  graduation_year   int,
  cgpa              numeric(4,2),
  coursework        text[] default '{}',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.skills (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  skill_name        text not null,
  category          text,
  proficiency       text check (proficiency in ('beginner', 'intermediate', 'advanced', 'expert')),
  years_experience  numeric(3,1),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.projects (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  name              text not null,
  description       text,
  technologies      text[] default '{}',
  contribution      text,
  impact            text,
  github_url        text,
  live_url          text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.experience (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  company           text not null,
  role              text not null,
  start_date        date,
  end_date          date,
  description       text,
  technologies      text[] default '{}',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.certifications (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  name              text not null,
  issuer            text,
  issue_date        date,
  credential_url    text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Indexes for the lookup every list-by-user query does.
create index if not exists idx_education_user_id      on public.education (user_id);
create index if not exists idx_skills_user_id          on public.skills (user_id);
create index if not exists idx_projects_user_id        on public.projects (user_id);
create index if not exists idx_experience_user_id      on public.experience (user_id);
create index if not exists idx_certifications_user_id  on public.certifications (user_id);

-- Reuse the same updated_at trigger function created in 0001_profiles.sql.
do $$
declare
  t text;
begin
  foreach t in array array['education', 'skills', 'projects', 'experience', 'certifications']
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', t, t);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end $$;

-- RLS: identical own-row-only pattern as profiles, applied to all five tables.
do $$
declare
  t text;
begin
  foreach t in array array['education', 'skills', 'projects', 'experience', 'certifications']
  loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists "%I_select_own" on public.%I', t, t);
    execute format(
      'create policy "%I_select_own" on public.%I for select using (auth.uid() = user_id)', t, t
    );

    execute format('drop policy if exists "%I_insert_own" on public.%I', t, t);
    execute format(
      'create policy "%I_insert_own" on public.%I for insert with check (auth.uid() = user_id)', t, t
    );

    execute format('drop policy if exists "%I_update_own" on public.%I', t, t);
    execute format(
      'create policy "%I_update_own" on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)',
      t, t
    );

    execute format('drop policy if exists "%I_delete_own" on public.%I', t, t);
    execute format(
      'create policy "%I_delete_own" on public.%I for delete using (auth.uid() = user_id)', t, t
    );
  end loop;
end $$;
