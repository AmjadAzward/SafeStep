-- SafeStep: 0003_rls.sql
-- Strict Row Level Security policies for every table.

alter table public.profiles enable row level security;
alter table public.areas enable row level security;
alter table public.officer_areas enable row level security;
alter table public.households enable row level security;
alter table public.alerts enable row level security;
alter table public.responses enable row level security;
alter table public.sms_log enable row level security;

-- profiles
create policy "profiles_select_own"
  on public.profiles for select
  using (id = auth.uid());

create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- areas (readable by signed-in users for registration dropdown)
create policy "areas_select_authenticated"
  on public.areas for select
  to authenticated
  using (true);

-- officer_areas
create policy "officer_areas_select_own"
  on public.officer_areas for select
  using (officer_id = auth.uid());

-- households
create policy "households_select_own"
  on public.households for select
  using (user_id = auth.uid());

create policy "households_select_officer_area"
  on public.households for select
  using (public.is_officer_for_area(area_id));

create policy "households_insert_own"
  on public.households for insert
  with check (user_id = auth.uid() and consent_at is not null);

create policy "households_insert_officer_assisted"
  on public.households for insert
  with check (
    public.is_officer_for_area(area_id)
    and user_id is null
    and registered_by = auth.uid()
    and consent_at is not null
  );

create policy "households_update_own"
  on public.households for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and consent_at is not null);

create policy "households_update_officer_area"
  on public.households for update
  using (public.is_officer_for_area(area_id))
  with check (public.is_officer_for_area(area_id));

create policy "households_delete_own"
  on public.households for delete
  using (user_id = auth.uid());

-- alerts
create policy "alerts_select_resident_area"
  on public.alerts for select
  using (area_id = public.my_household_area_id());

create policy "alerts_select_officer_area"
  on public.alerts for select
  using (public.is_officer_for_area(area_id));

create policy "alerts_update_officer_area"
  on public.alerts for update
  using (public.is_officer_for_area(area_id))
  with check (public.is_officer_for_area(area_id));

-- responses
create policy "responses_select_own_household"
  on public.responses for select
  using (
    exists (
      select 1 from public.households h
      where h.id = responses.household_id
        and h.user_id = auth.uid()
    )
  );

create policy "responses_select_officer_area"
  on public.responses for select
  using (
    exists (
      select 1 from public.alerts a
      where a.id = responses.alert_id
        and public.is_officer_for_area(a.area_id)
    )
  );

create policy "responses_update_own_household_open_alert"
  on public.responses for update
  using (
    exists (
      select 1
      from public.households h
      join public.alerts a on a.id = responses.alert_id
      where h.id = responses.household_id
        and h.user_id = auth.uid()
        and a.status = 'open'
    )
  )
  with check (
    exists (
      select 1
      from public.households h
      join public.alerts a on a.id = responses.alert_id
      where h.id = responses.household_id
        and h.user_id = auth.uid()
        and a.status = 'open'
    )
  );

create policy "responses_update_officer_area"
  on public.responses for update
  using (
    exists (
      select 1 from public.alerts a
      where a.id = responses.alert_id
        and public.is_officer_for_area(a.area_id)
    )
  )
  with check (
    exists (
      select 1 from public.alerts a
      where a.id = responses.alert_id
        and public.is_officer_for_area(a.area_id)
    )
  );

-- sms_log
create policy "sms_log_select_own_household"
  on public.sms_log for select
  using (
    exists (
      select 1 from public.households h
      where h.id = sms_log.household_id
        and h.user_id = auth.uid()
    )
  );

create policy "sms_log_select_officer_area"
  on public.sms_log for select
  using (
    exists (
      select 1 from public.alerts a
      where a.id = sms_log.alert_id
        and public.is_officer_for_area(a.area_id)
    )
  );
