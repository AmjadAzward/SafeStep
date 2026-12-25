-- SafeStep: 0003_rls.sql
-- Strict Row Level Security policies for every table.
-- Uses `to authenticated` and `(select auth.uid())` per Supabase security & performance best practices.

alter table public.profiles enable row level security;
alter table public.areas enable row level security;
alter table public.officer_areas enable row level security;
alter table public.households enable row level security;
alter table public.alerts enable row level security;
alter table public.responses enable row level security;
alter table public.sms_log enable row level security;

-- Explicit least-privilege table grants (no anon access to any table)
revoke all on public.profiles, public.areas, public.officer_areas, public.households, public.alerts, public.responses, public.sms_log from anon;
grant select, update on public.profiles to authenticated;
grant select on public.areas, public.officer_areas, public.sms_log to authenticated;
grant select, insert, update, delete on public.households to authenticated;
grant select, update on public.alerts, public.responses to authenticated;

-- profiles
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- areas (readable by signed-in users for registration dropdown)
create policy "areas_select_authenticated"
  on public.areas for select
  to authenticated
  using (true);

-- officer_areas
create policy "officer_areas_select_own"
  on public.officer_areas for select
  to authenticated
  using (officer_id = (select auth.uid()));

-- households (consolidated SELECT/UPDATE to avoid multiple permissive policy overhead)
create policy "households_select_own_or_officer"
  on public.households for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_officer_for_area(area_id)
  );

create policy "households_insert_own_or_assisted"
  on public.households for insert
  to authenticated
  with check (
    consent_at is not null
    and (
      user_id = (select auth.uid())
      or (
        public.is_officer_for_area(area_id)
        and user_id is null
        and registered_by = (select auth.uid())
      )
    )
  );

create policy "households_update_own_or_officer"
  on public.households for update
  to authenticated
  using (
    user_id = (select auth.uid())
    or public.is_officer_for_area(area_id)
  )
  with check (
    (user_id = (select auth.uid()) and consent_at is not null)
    or public.is_officer_for_area(area_id)
  );

create policy "households_delete_own"
  on public.households for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- alerts
create policy "alerts_select_resident_or_officer"
  on public.alerts for select
  to authenticated
  using (
    area_id = public.my_household_area_id()
    or public.is_officer_for_area(area_id)
  );

create policy "alerts_update_officer_area"
  on public.alerts for update
  to authenticated
  using (public.is_officer_for_area(area_id))
  with check (public.is_officer_for_area(area_id));

-- responses
create policy "responses_select_own_or_officer"
  on public.responses for select
  to authenticated
  using (
    exists (
      select 1 from public.households h
      where h.id = responses.household_id
        and h.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.alerts a
      where a.id = responses.alert_id
        and public.is_officer_for_area(a.area_id)
    )
  );

create policy "responses_update_own_or_officer"
  on public.responses for update
  to authenticated
  using (
    exists (
      select 1
      from public.households h
      join public.alerts a on a.id = responses.alert_id
      where h.id = responses.household_id
        and h.user_id = (select auth.uid())
        and a.status = 'open'
    )
    or exists (
      select 1 from public.alerts a
      where a.id = responses.alert_id
        and public.is_officer_for_area(a.area_id)
    )
  )
  with check (
    exists (
      select 1
      from public.households h
      join public.alerts a on a.id = responses.alert_id
      where h.id = responses.household_id
        and h.user_id = (select auth.uid())
        and a.status = 'open'
    )
    or exists (
      select 1 from public.alerts a
      where a.id = responses.alert_id
        and public.is_officer_for_area(a.area_id)
    )
  );

-- sms_log
create policy "sms_log_select_own_or_officer"
  on public.sms_log for select
  to authenticated
  using (
    exists (
      select 1 from public.households h
      where h.id = sms_log.household_id
        and h.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.alerts a
      where a.id = sms_log.alert_id
        and public.is_officer_for_area(a.area_id)
    )
  );
