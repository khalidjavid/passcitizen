-- PassCitizen accounts: progress sync and purchases.
-- Run once in the Supabase dashboard (SQL editor), or with `supabase db push`.
--
-- Row-level security (RLS) is on for every table: a signed-in learner can only ever
-- read or change their own rows, even though the app talks to the database directly.

-- Learning progress, one row per learner per country pack.
create table if not exists public.progress (
  user_id    uuid not null references auth.users (id) on delete cascade,
  pack_id    text not null check (char_length(pack_id) between 1 and 40),
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, pack_id),
  constraint progress_size check (pg_column_size(data) < 200000)
);

alter table public.progress enable row level security;

create policy "read own progress" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own progress" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own progress" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own progress" on public.progress
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Purchases. Learners can READ their own purchases but never write them:
-- only our server (service role key, which bypasses RLS) records a purchase after checking it.
create table if not exists public.purchases (
  user_id    uuid not null references auth.users (id) on delete cascade,
  pack_id    text not null check (char_length(pack_id) between 1 and 40),
  source     text not null check (source in ('stripe', 'app-store')),
  reference  text not null unique,            -- Stripe checkout session id or store transaction id
  created_at timestamptz not null default now(),
  primary key (user_id, pack_id)
);

alter table public.purchases enable row level security;

create policy "read own purchases" on public.purchases
  for select to authenticated using ((select auth.uid()) = user_id);
-- No insert / update / delete policies: the app cannot add or change purchases.
