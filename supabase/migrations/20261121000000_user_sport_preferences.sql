-- Per-user sport tabs for signed-in onboarding (nav filtering).
begin;

create table if not exists public.user_sport_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  sport_ids text[] not null check (cardinality(sport_ids) >= 1),
  updated_at timestamptz not null default now()
);

alter table public.user_sport_preferences enable row level security;

grant select, insert, update on public.user_sport_preferences to authenticated;

create policy user_sport_preferences_select_own
  on public.user_sport_preferences
  for select
  to authenticated
  using (user_id = auth.uid());

create policy user_sport_preferences_insert_own
  on public.user_sport_preferences
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy user_sport_preferences_update_own
  on public.user_sport_preferences
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

commit;