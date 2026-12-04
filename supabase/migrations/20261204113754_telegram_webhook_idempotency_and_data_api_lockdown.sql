-- Telegram can redeliver an update when the webhook response is slow or lost. Keeping the update id makes every
-- handler idempotent across Render instances and process restarts; rows older than seven days are pruned by the app.
create table if not exists public.telegram_updates (
  update_id bigint primary key,
  received_at timestamptz not null default now(),
  completed_at timestamptz
);

alter table public.telegram_updates add column if not exists completed_at timestamptz;

create index if not exists telegram_updates_received_at_idx
  on public.telegram_updates (received_at);

alter table public.telegram_updates enable row level security;

-- EduLevel does not query application tables from a browser Supabase client. The Next.js server connects through
-- DATABASE_URL and owns all authorization. Revoke Data API grants as a second boundary in addition to fail-closed
-- RLS. Conditional role checks keep this migration compatible with the isolated plain-Postgres CI database.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all privileges on all tables in schema public from anon';
    execute 'revoke all privileges on all sequences in schema public from anon';
    execute 'alter default privileges for role postgres in schema public revoke select, insert, update, delete on tables from anon';
    execute 'alter default privileges for role postgres in schema public revoke usage, select on sequences from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all privileges on all tables in schema public from authenticated';
    execute 'revoke all privileges on all sequences in schema public from authenticated';
    execute 'alter default privileges for role postgres in schema public revoke select, insert, update, delete on tables from authenticated';
    execute 'alter default privileges for role postgres in schema public revoke usage, select on sequences from authenticated';
  end if;
end
$$;

-- Every current application table is server-only. This also protects tables from early migrations that predate the
-- explicit RLS migration. No permissive policy is intentionally created.
do $$
declare
  table_name text;
begin
  for table_name in
    select tablename from pg_tables where schemaname = 'public' and tableowner = current_user
  loop
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end
$$;
