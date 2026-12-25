-- SafeStep: seed.sql
-- Seeds 3 fictional areas (can be run directly in Supabase SQL Editor).
-- For the officer auth user and 200 fictional households, run `npm run seed`
-- with SUPABASE_SERVICE_ROLE_KEY set in your environment.

insert into public.areas (id, name, district)
values
  ('11111111-1111-4111-8111-111111111101', 'Kalu River Lowland', 'Kalutara'),
  ('11111111-1111-4111-8111-111111111102', 'Hantana Ridge Ward', 'Kandy'),
  ('11111111-1111-4111-8111-111111111103', 'Gintota Marsh South', 'Galle')
on conflict (name) do nothing;
