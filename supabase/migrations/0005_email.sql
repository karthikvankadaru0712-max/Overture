-- 0005_email.sql
-- Phase 14–15: email OAuth connections + surfaced opportunities.
-- Run after 0001–0004, in the Supabase SQL editor.

create table if not exists public.email_connections (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users (id) on delete cascade,
  provider            text not null check (provider in ('google', 'microsoft')),
  access_token        text not null,
  refresh_token       text,
  token_expires_at    timestamptz,
  scope               text,
  connected_at        timestamptz not null default now(),
  unique (user_id, provider)
);

create table if not exists public.email_opportunities (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users (id) on delete cascade,
  provider            text not null,
  message_reference   text,
  company             text,
  job_title           text,
  job_url             text,
  deadline            text,
  match_score         int,
  status              text not null default 'new' check (status in ('new', 'viewed', 'dismissed', 'saved')),
  created_at          timestamptz not null default now()
);

create index if not exists idx_email_connections_user_id on public.email_connections (user_id);
create index if not exists idx_email_opportunities_user_id on public.email_opportunities (user_id);

alter table public.email_connections enable row level security;
alter table public.email_opportunities enable row level security;

drop policy if exists "email_connections_all_own" on public.email_connections;
create policy "email_connections_all_own" on public.email_connections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "email_opportunities_all_own" on public.email_opportunities;
create policy "email_opportunities_all_own" on public.email_opportunities
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- SECURITY NOTE: access_token/refresh_token are stored in plaintext here for
-- MVP simplicity, protected only by RLS + the service-role key never being
-- exposed client-side. Before production use with real users, encrypt these
-- columns at rest (e.g. pgsodium/Vault on Supabase, or application-level
-- envelope encryption) — plaintext OAuth tokens in the database is a real
-- risk if the database itself is ever compromised.
