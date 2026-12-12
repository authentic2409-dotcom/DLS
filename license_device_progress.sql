-- Driving license study tool: cross-device synchronization
-- Run this ONCE in the same Supabase project used by CBA MasterGuide.
-- It deliberately uses a separate table and does not modify CBA data.

create table if not exists public.license_device_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  device_id text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, device_id)
);

alter table public.license_device_progress enable row level security;

revoke all on table public.license_device_progress from anon, authenticated;
grant select, insert, update on table public.license_device_progress to authenticated;

drop policy if exists "License users read own device progress" on public.license_device_progress;
create policy "License users read own device progress"
  on public.license_device_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "License users insert own device progress" on public.license_device_progress;
create policy "License users insert own device progress"
  on public.license_device_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "License users update own device progress" on public.license_device_progress;
create policy "License users update own device progress"
  on public.license_device_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Enable Realtime so changes from other devices are received automatically.
-- This statement is intended to be run once for this new table.
alter publication supabase_realtime add table public.license_device_progress;
