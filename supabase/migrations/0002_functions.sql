-- SafeStep: 0002_functions.sql
-- Auth triggers, guardrails, transactional alert creation, and restricted buddy-check RPCs.

-- Automatically create a resident profile when a new user signs up.
-- Public sign-up can NEVER create an officer; officers are promoted by the seed script only.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, role, full_name, phone)
  values (
    new.id,
    'resident',
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent users from changing their own role.
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role
    and coalesce(current_setting('role', true), '') not in ('service_role', 'postgres')
    and current_user not in ('postgres', 'supabase_admin') then
    raise exception 'Users cannot change their own role.';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_change on public.profiles;
create trigger trg_prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_role_change();

-- Helper: check if current user is an officer assigned to an area.
create or replace function public.is_officer_for_area(p_area_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    join public.officer_areas oa on oa.officer_id = p.id
    where p.id = auth.uid()
      and p.role = 'officer'
      and oa.area_id = p_area_id
  );
$$;

-- Helper: get current user's household area id.
create or replace function public.my_household_area_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select h.area_id from public.households h where h.user_id = auth.uid() limit 1;
$$;

-- Enforce buddy household rules: same area, and reset acceptance when buddy changes.
create or replace function public.validate_household_buddy()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_buddy_area uuid;
begin
  if new.buddy_household_id is not null then
    select area_id into v_buddy_area from public.households where id = new.buddy_household_id;
    if v_buddy_area is null then
      raise exception 'Selected buddy household does not exist.';
    end if;
    if v_buddy_area <> new.area_id then
      raise exception 'Buddy household must be in the same area.';
    end if;
  end if;

  if tg_op = 'UPDATE' and new.buddy_household_id is distinct from old.buddy_household_id then
    new.buddy_accepted_at := null;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_validate_household_buddy on public.households;
create trigger trg_validate_household_buddy
  before insert or update on public.households
  for each row execute function public.validate_household_buddy();

-- Enforce response update rules for residents vs officers.
create or replace function public.enforce_response_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_alert record;
  v_is_officer boolean;
begin
  -- Allow trusted security definer functions running without auth context (e.g. buddy RPC)
  if current_setting('safestep.trusted_rpc', true) = 'true' then
    new.updated_at := now();
    return new;
  end if;

  select id, area_id, status into v_alert from public.alerts where id = old.alert_id;
  v_is_officer := public.is_officer_for_area(v_alert.area_id);

  if not v_is_officer then
    -- Resident can only change their own status/need_type while the alert is open.
    if v_alert.status <> 'open' then
      raise exception 'Alert is closed; replies can no longer be changed.';
    end if;
    if new.alert_id <> old.alert_id or new.household_id <> old.household_id then
      raise exception 'Cannot reassign a response.';
    end if;
    if new.followed_up is distinct from old.followed_up then
      raise exception 'Only officers can mark follow-up.';
    end if;
    new.reported_by := 'self';
    if new.status = 'safe' then
      new.need_type := null;
    end if;
    if new.status <> 'none' and old.first_replied_at is null then
      new.first_replied_at := now();
    else
      new.first_replied_at := old.first_replied_at;
    end if;
  else
    -- Officer recording a reply on behalf of a household or toggling followed_up.
    if new.status is distinct from old.status or new.need_type is distinct from old.need_type then
      new.reported_by := 'officer';
      if new.status = 'safe' then
        new.need_type := null;
      end if;
      if new.status <> 'none' and old.first_replied_at is null then
        new.first_replied_at := now();
      end if;
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_enforce_response_update on public.responses;
create trigger trg_enforce_response_update
  before update on public.responses
  for each row execute function public.enforce_response_update();

-- Build localized simulated SMS message (Sinhala & Tamil strings: NEEDS REVIEW)
create or replace function public.format_simulated_sms(
  p_lang public.app_language,
  p_hazard public.hazard_type,
  p_level public.alert_level,
  p_safe_location text,
  p_reply_minutes integer
)
returns text
language sql
immutable
set search_path = public
as $$
  select case p_lang
    -- NEEDS REVIEW: Sinhala simulated SMS template
    when 'si' then format(
      'SafeStep [අනුකරණය කළ අනතුරු ඇඟවීමක්, නිල නිවේදනයක් නොවේ]: %s %s අනතුරු ඇඟවීම. ආරක්ෂිත ස්ථානය: %s. මිනිත්තු %sක් ඇතුළත "මම ආරක්ෂිතයි" හෝ "මට උදව් අවශ්‍යයි" ලෙස පිළිතුරු දෙන්න.',
      case p_level when 'high' then 'ඉහළ' when 'medium' then 'මධ්‍යම' else 'අඩු' end,
      case p_hazard when 'flood' then 'ගංවතුර' else 'නායයෑම්' end,
      p_safe_location,
      p_reply_minutes
    )
    -- NEEDS REVIEW: Tamil simulated SMS template
    when 'ta' then format(
      'SafeStep [உருவகப்படுத்தப்பட்ட எச்சரிக்கை, அதிகாரப்பூர்வ அறிவிப்பு அல்ல]: %s %s எச்சரிக்கை. பாதுகாப்பான இடம்: %s. %s நிமிடங்களுக்குள் "நான் பாதுகாப்பாக உள்ளேன்" அல்லது "எனக்கு உதவி தேவை" என பதிலளிக்கவும்.',
      case p_level when 'high' then 'உயர்' when 'medium' then 'நடுத்தர' else 'குறைந்த' end,
      case p_hazard when 'flood' then 'வெள்ளம்' else 'மண்சரிவு' end,
      p_safe_location,
      p_reply_minutes
    )
    else format(
      'SafeStep [Simulated alert, not an official warning]: %s %s alert. Safe location: %s. Reply Safe or Need Help within %s minutes.',
      upper(p_level::text),
      p_hazard::text,
      p_safe_location,
      p_reply_minutes
    )
  end;
$$;

-- Transactional alert creation: inserts alert + responses (none) + sms_log atomically.
create or replace function public.create_alert(
  p_area_id uuid,
  p_hazard public.hazard_type,
  p_level public.alert_level,
  p_safe_location text,
  p_reply_minutes integer default 15
)
returns public.alerts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_alert public.alerts;
begin
  if not public.is_officer_for_area(p_area_id) then
    raise exception 'Not authorized to create alerts for this area.';
  end if;

  insert into public.alerts (area_id, hazard, level, safe_location, reply_minutes, created_by, status)
  values (p_area_id, p_hazard, p_level, trim(p_safe_location), coalesce(p_reply_minutes, 15), auth.uid(), 'open')
  returning * into v_alert;

  insert into public.responses (alert_id, household_id, status, reported_by)
  select v_alert.id, h.id, 'none', 'self'
  from public.households h
  where h.area_id = p_area_id;

  insert into public.sms_log (alert_id, household_id, message)
  select
    v_alert.id,
    h.id,
    public.format_simulated_sms(h.language, p_hazard, p_level, trim(p_safe_location), v_alert.reply_minutes)
  from public.households h
  where h.area_id = p_area_id;

  return v_alert;
end;
$$;

-- Close an alert (officer only).
create or replace function public.close_alert(p_alert_id uuid)
returns public.alerts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_alert public.alerts;
begin
  select * into v_alert from public.alerts where id = p_alert_id;
  if v_alert.id is null then
    raise exception 'Alert not found.';
  end if;
  if not public.is_officer_for_area(v_alert.area_id) then
    raise exception 'Not authorized to close alerts for this area.';
  end if;

  update public.alerts
  set status = 'closed', closed_at = coalesce(closed_at, now())
  where id = p_alert_id
  returning * into v_alert;

  return v_alert;
end;
$$;

-- Minimal household directory for choosing a buddy in the same area.
-- Returns ONLY id and name — no vulnerability flags, phone, or responses.
create or replace function public.list_area_buddies(p_area_id uuid)
returns table (id uuid, name text)
language sql
stable
security definer
set search_path = public
as $$
  select h.id, h.name
  from public.households h
  where h.area_id = p_area_id
    and (h.user_id is distinct from auth.uid())
    and h.user_id is not null
  order by h.name asc;
$$;

-- Pending buddy nominations sent to the caller's household.
create or replace function public.get_pending_buddy_nominations()
returns table (household_id uuid, household_name text)
language sql
stable
security definer
set search_path = public
as $$
  select target.id, target.name
  from public.households me
  join public.households target on target.buddy_household_id = me.id
  where me.user_id = auth.uid()
    and target.buddy_accepted_at is null
    and target.area_id = me.area_id;
$$;

-- Accept or decline a buddy nomination.
create or replace function public.respond_buddy_nomination(
  p_target_household_id uuid,
  p_accept boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_my_id uuid;
begin
  select id into v_my_id from public.households where user_id = auth.uid();
  if v_my_id is null then
    raise exception 'Register your household first.';
  end if;

  if p_accept then
    update public.households
    set buddy_accepted_at = now()
    where id = p_target_household_id
      and buddy_household_id = v_my_id;
  else
    update public.households
    set buddy_household_id = null, buddy_accepted_at = null
    where id = p_target_household_id
      and buddy_household_id = v_my_id;
  end if;
end;
$$;

-- Restricted buddy check requests: returns ONLY household name (and alert metadata)
-- when reply_minutes has elapsed and target household still has status = 'none'.
create or replace function public.get_buddy_check_requests()
returns table (
  alert_id uuid,
  household_id uuid,
  household_name text,
  hazard public.hazard_type,
  level public.alert_level,
  safe_location text,
  reply_minutes integer,
  alert_created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    a.id as alert_id,
    target.id as household_id,
    target.name as household_name,
    a.hazard,
    a.level,
    a.safe_location,
    a.reply_minutes,
    a.created_at as alert_created_at
  from public.households me
  join public.households target
    on target.buddy_household_id = me.id
   and target.buddy_accepted_at is not null
   and target.area_id = me.area_id
  join public.alerts a
    on a.area_id = target.area_id
   and a.status = 'open'
   and now() >= a.created_at + make_interval(mins => a.reply_minutes)
  join public.responses r
    on r.alert_id = a.id
   and r.household_id = target.id
   and r.status = 'none'
  where me.user_id = auth.uid();
$$;

-- Submit a buddy report for a silent household after reply_minutes elapsed.
create or replace function public.submit_buddy_report(
  p_alert_id uuid,
  p_target_household_id uuid,
  p_status public.response_status,
  p_need_type public.need_type default null
)
returns public.responses
language plpgsql
security definer
set search_path = public
as $$
declare
  v_my_id uuid;
  v_resp public.responses;
  v_valid boolean;
begin
  if p_status not in ('safe', 'need_help') then
    raise exception 'Buddy must report safe or need_help.';
  end if;

  select id into v_my_id from public.households where user_id = auth.uid();
  if v_my_id is null then
    raise exception 'No household registered for caller.';
  end if;

  select exists (
    select 1
    from public.households target
    join public.alerts a on a.id = p_alert_id and a.area_id = target.area_id
    join public.responses r on r.alert_id = a.id and r.household_id = target.id
    where target.id = p_target_household_id
      and target.buddy_household_id = v_my_id
      and target.buddy_accepted_at is not null
      and a.status = 'open'
      and now() >= a.created_at + make_interval(mins => a.reply_minutes)
      and r.status = 'none'
  ) into v_valid;

  if not v_valid then
    raise exception 'This buddy check request is no longer eligible.';
  end if;

  perform set_config('safestep.trusted_rpc', 'true', true);

  update public.responses
  set
    status = p_status,
    need_type = case when p_status = 'need_help' then p_need_type else null end,
    reported_by = 'buddy',
    first_replied_at = coalesce(first_replied_at, now()),
    updated_at = now()
  where alert_id = p_alert_id
    and household_id = p_target_household_id
  returning * into v_resp;

  return v_resp;
end;
$$;

-- Tighten function execution privileges: never expose privileged RPCs to anon/public.
revoke execute on function public.is_officer_for_area(uuid) from public, anon;
grant execute on function public.is_officer_for_area(uuid) to authenticated;

revoke execute on function public.my_household_area_id() from public, anon;
grant execute on function public.my_household_area_id() to authenticated;

revoke execute on function public.create_alert(uuid, public.hazard_type, public.alert_level, text, integer) from public, anon;
grant execute on function public.create_alert(uuid, public.hazard_type, public.alert_level, text, integer) to authenticated;

revoke execute on function public.close_alert(uuid) from public, anon;
grant execute on function public.close_alert(uuid) to authenticated;

revoke execute on function public.list_area_buddies(uuid) from public, anon;
grant execute on function public.list_area_buddies(uuid) to authenticated;

revoke execute on function public.get_pending_buddy_nominations() from public, anon;
grant execute on function public.get_pending_buddy_nominations() to authenticated;

revoke execute on function public.respond_buddy_nomination(uuid, boolean) from public, anon;
grant execute on function public.respond_buddy_nomination(uuid, boolean) to authenticated;

revoke execute on function public.get_buddy_check_requests() from public, anon;
grant execute on function public.get_buddy_check_requests() to authenticated;

revoke execute on function public.submit_buddy_report(uuid, uuid, public.response_status, public.need_type) from public, anon;
grant execute on function public.submit_buddy_report(uuid, uuid, public.response_status, public.need_type) to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.prevent_role_change() from public, anon, authenticated;
revoke execute on function public.validate_household_buddy() from public, anon, authenticated;
revoke execute on function public.enforce_response_update() from public, anon, authenticated;
