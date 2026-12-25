-- SafeStep: 0004_realtime.sql
-- Enable Supabase Realtime broadcasting on live operational tables.

alter publication supabase_realtime add table public.alerts;
alter publication supabase_realtime add table public.responses;
alter publication supabase_realtime add table public.sms_log;
