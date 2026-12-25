-- SafeStep: seed.sql
-- Idempotent SQL Editor seed script (no service_role key needed!).
-- Seeds: 3 fictional areas, promotes officer@safestep.demo (if created in Auth),
-- assigns all 3 areas, and inserts 200 fictional households + 1 open sample alert.
--
-- Before running:
--   In Supabase Dashboard -> Authentication -> Users -> Add user -> Create new user:
--     Email: officer@safestep.demo
--     Password: (your choice)
--     Auto Confirm User: ON

-- 1) 3 fictional areas
insert into public.areas (id, name, district)
values
  ('11111111-1111-4111-8111-111111111101', 'Kalu River Lowland', 'Kalutara'),
  ('11111111-1111-4111-8111-111111111102', 'Hantana Ridge Ward', 'Kandy'),
  ('11111111-1111-4111-8111-111111111103', 'Gintota Marsh South', 'Galle')
on conflict (name) do nothing;

-- 2) Promote officer, assign all 3 areas, seed 200 households, and create 1 sample open alert
do $$
declare
  v_officer_id uuid;
  v_area_ids uuid[] := array[
    '11111111-1111-4111-8111-111111111101'::uuid,
    '11111111-1111-4111-8111-111111111102'::uuid,
    '11111111-1111-4111-8111-111111111103'::uuid
  ];
  v_surnames text[] := array[
    'Perera', 'Silva', 'Fernando', 'Jayawardena', 'Bandara', 'Rathnayake',
    'Wijesinghe', 'Gunawardena', 'De Alwis', 'Karunaratne', 'Dissanayake', 'Senanayake',
    'Rajapaksa', 'Nadesan', 'Selvarajah', 'Krishnan', 'Ramasamy', 'Subramaniam',
    'Hameed', 'Farook', 'Marikkar', 'Azward', 'Liyanage', 'Mendis', 'Abeysekera'
  ];
  v_streets text[] := array[
    'Riverbank Lane', 'Temple Road', 'Station Approach', 'School Lane', 'Paddy Field Track',
    'Upper Ridge Path', 'Hospital Road', 'Bazaar Street', 'Cinnamon Gardens Rd', 'Canal Side'
  ];
  v_hh_count integer;
  v_alert_count integer;
  v_alert_id uuid;
  i integer;
  v_area_id uuid;
  v_lang public.app_language;
begin
  select id into v_officer_id
  from auth.users
  where lower(email) = 'officer@safestep.demo'
  limit 1;

  if v_officer_id is null then
    raise notice 'Areas seeded! Now create officer@safestep.demo in Authentication -> Users (Auto Confirm ON) and re-run this SQL.';
    return;
  end if;

  -- Ensure officer profile & role
  insert into public.profiles (id, role, full_name, phone)
  values (v_officer_id, 'officer', 'Nimali Fernando (Duty Officer)', '+94 77 000 0100')
  on conflict (id) do update
    set role = 'officer',
        full_name = 'Nimali Fernando (Duty Officer)',
        phone = '+94 77 000 0100',
        updated_at = now();

  -- Assign officer to all 3 fictional areas
  insert into public.officer_areas (officer_id, area_id)
  select v_officer_id, unnest(v_area_ids)
  on conflict (officer_id, area_id) do nothing;

  -- Seed 200 fictional households (idempotent)
  select count(*) into v_hh_count from public.households;
  if v_hh_count < 200 then
    for i in (v_hh_count + 1)..200 loop
      v_area_id := v_area_ids[((i - 1) % 3) + 1];
      v_lang := case
        when (i % 10) < 5 then 'en'::public.app_language
        when (i % 10) < 8 then 'si'::public.app_language
        else 'ta'::public.app_language
      end;

      insert into public.households (
        user_id,
        registered_by,
        area_id,
        name,
        address,
        contact_phone,
        language,
        has_elderly,
        has_infant,
        needs_mobility_help,
        consent_at
      )
      values (
        null,
        v_officer_id,
        v_area_id,
        v_surnames[((i * 7) % array_length(v_surnames, 1)) + 1] || ' Household #' || lpad(i::text, 3, '0'),
        (10 + (i % 140))::text || ' ' || v_streets[((i * 3) % array_length(v_streets, 1)) + 1],
        '+94 77 ' || lpad((100 + (i % 899))::text, 3, '0') || ' ' || lpad((1000 + ((i * 73) % 8999))::text, 4, '0'),
        v_lang,
        (i % 4 = 0),
        (i % 6 = 0),
        (i % 7 = 0),
        now() - make_interval(days => (i % 14))
      );
    end loop;
  end if;

  -- Create 1 sample open alert with responses + simulated SMS log if none exist yet
  select count(*) into v_alert_count from public.alerts;
  if v_alert_count = 0 then
    insert into public.alerts (area_id, hazard, level, safe_location, reply_minutes, created_by, status)
    values (
      '11111111-1111-4111-8111-111111111101'::uuid,
      'flood',
      'high',
      'Kalutara Central School Hall',
      15,
      v_officer_id,
      'open'
    )
    returning id into v_alert_id;

    insert into public.responses (alert_id, household_id, status, reported_by)
    select v_alert_id, h.id, 'none', 'self'
    from public.households h
    where h.area_id = '11111111-1111-4111-8111-111111111101'::uuid;

    insert into public.sms_log (alert_id, household_id, message)
    select
      v_alert_id,
      h.id,
      public.format_simulated_sms(h.language, 'flood', 'high', 'Kalutara Central School Hall', 15)
    from public.households h
    where h.area_id = '11111111-1111-4111-8111-111111111101'::uuid;
  end if;

  raise notice 'Done! Seeded 3 areas, officer %, 200 households, and sample open alert.', v_officer_id;
end $$;
