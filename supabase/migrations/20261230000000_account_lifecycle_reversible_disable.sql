create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table if not exists public.account_lifecycle (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'disabled')),
  disabled_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint account_lifecycle_status_timestamp_check
    check ((status = 'disabled' and disabled_at is not null) or (status = 'active' and disabled_at is null))
);

alter table public.account_lifecycle enable row level security;
revoke all on public.account_lifecycle from anon, authenticated;
grant all on public.account_lifecycle to service_role;

create or replace function private.is_account_active()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1
    from public.account_lifecycle lifecycle
    where lifecycle.user_id = (select auth.uid())
      and lifecycle.status = 'disabled'
  );
$$;

revoke all on function private.is_account_active() from public, anon;
grant execute on function private.is_account_active() to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own active profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id and (select private.is_account_active()));

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own active profile"
on public.profiles for update to authenticated
using ((select auth.uid()) = id and (select private.is_account_active()))
with check ((select auth.uid()) = id and (select private.is_account_active()));
