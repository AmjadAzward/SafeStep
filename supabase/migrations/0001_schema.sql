-- SafeStep: 0001_schema.sql
-- Core schema, enums, constraints, and indexes.

create extension if not exists pgcrypto;

-- Enums
do $$ begin
  create type public.user_role as enum ('resident', 'officer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.app_language as enum ('en', 'si', 'ta');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.hazard_type as enum ('flood', 'landslide');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.alert_level as enum ('high', 'medium', 'low');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.alert_status as enum ('open', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.response_status as enum ('none', 'safe', 'need_help');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_source as enum ('self', 'buddy', 'officer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.need_type as enum ('medical', 'transport', 'supplies');
exception when duplicate_object then null; end $$;

-- Tables
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'resident',
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.areas (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  district text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.officer_areas (
  officer_id uuid not null references public.profiles (id) on delete cascade,
  area_id uuid not null references public.areas (id) on delete cascade,
  primary key (officer_id, area_id)
);

create table if not exists public.households (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete cascade,
  registered_by uuid references public.profiles (id) on delete set null,
  area_id uuid not null references public.areas (id) on delete restrict,
  name text not null check (char_length(trim(name)) between 2 and 120),
  address text,
  contact_phone text,
  language public.app_language not null default 'en',
  has_elderly boolean not null default false,
  has_infant boolean not null default false,
  needs_mobility_help boolean not null default false,
  buddy_household_id uuid references public.households (id) on delete set null,
  buddy_accepted_at timestamptz,
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint households_buddy_not_self check (buddy_household_id is null or buddy_household_id <> id)
);

create index if not exists idx_households_area on public.households (area_id);
create index if not exists idx_households_buddy on public.households (buddy_household_id);
create index if not exists idx_households_registered_by on public.households (registered_by);
create index if not exists idx_officer_areas_area on public.officer_areas (area_id);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  area_id uuid not null references public.areas (id) on delete cascade,
  hazard public.hazard_type not null,
  level public.alert_level not null,
  safe_location text not null check (char_length(trim(safe_location)) between 2 and 200),
  status public.alert_status not null default 'open',
  reply_minutes integer not null default 15 check (reply_minutes between 1 and 180),
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  closed_at timestamptz
);

create index if not exists idx_alerts_area_status on public.alerts (area_id, status, created_at desc);
create index if not exists idx_alerts_created_by on public.alerts (created_by);

create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid not null references public.alerts (id) on delete cascade,
  household_id uuid not null references public.households (id) on delete cascade,
  status public.response_status not null default 'none',
  reported_by public.report_source not null default 'self',
  need_type public.need_type,
  first_replied_at timestamptz,
  followed_up boolean not null default false,
  notes text,
  updated_at timestamptz not null default now(),
  constraint responses_unique_alert_household unique (alert_id, household_id),
  constraint responses_need_type_only_when_help check (status = 'need_help' or need_type is null)
);

create index if not exists idx_responses_alert on public.responses (alert_id, status, updated_at);
create index if not exists idx_responses_household on public.responses (household_id);

create table if not exists public.sms_log (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid not null references public.alerts (id) on delete cascade,
  household_id uuid not null references public.households (id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_sms_log_alert on public.sms_log (alert_id, created_at desc);
create index if not exists idx_sms_log_household on public.sms_log (household_id);
