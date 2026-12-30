create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

alter table public.account_lifecycle
  add column if not exists deletion_processing_started_at timestamptz,
  add column if not exists deletion_next_attempt_at timestamptz,
  add column if not exists deletion_attempts integer not null default 0,
  add column if not exists deletion_last_error text;

alter table public.account_lifecycle
  drop constraint if exists account_lifecycle_status_check,
  drop constraint if exists account_lifecycle_status_timestamp_check;

alter table public.account_lifecycle
  add constraint account_lifecycle_status_check
    check (status in ('active', 'disabled', 'pending_deletion', 'deletion_processing', 'deleted')),
  add constraint account_lifecycle_status_timestamp_check
    check (
      (status = 'active' and disabled_at is null and deletion_requested_at is null and deletion_scheduled_for is null and deletion_processing_started_at is null)
      or (status = 'disabled' and disabled_at is not null and deletion_requested_at is null and deletion_scheduled_for is null and deletion_processing_started_at is null)
      or (status = 'pending_deletion' and disabled_at is null and deletion_requested_at is not null and deletion_scheduled_for = deletion_requested_at + interval '7 days' and deletion_processing_started_at is null)
      or (status = 'deletion_processing' and disabled_at is null and deletion_requested_at is not null and deletion_scheduled_for = deletion_requested_at + interval '7 days' and deletion_processing_started_at is not null)
      or (status = 'deleted' and disabled_at is null and deletion_requested_at is null and deletion_scheduled_for is null and deletion_processing_started_at is null)
    ),
  add constraint account_lifecycle_deletion_attempts_check
    check (deletion_attempts >= 0);

-- Retain a minimal tombstone after Auth deletion to block stale JWT access.
alter table public.account_lifecycle
  drop constraint if exists account_lifecycle_user_id_fkey;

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
      and lifecycle.status not in ('active', 'pending_deletion')
  );
$$;

revoke all on function private.is_account_active() from public, anon;
grant execute on function private.is_account_active() to authenticated;

create or replace function private.list_user_storage_objects(p_user_id uuid)
returns table(bucket_id text, name text)
language sql
stable
security definer
set search_path = ''
as $$
  select objects.bucket_id, objects.name
  from storage.objects objects
  where objects.owner_id = p_user_id::text
     or objects.owner = p_user_id;
$$;

revoke all on function private.list_user_storage_objects(uuid) from public, anon, authenticated;
grant execute on function private.list_user_storage_objects(uuid) to service_role;

create or replace function private.claim_due_account_deletions(p_limit integer default 10)
returns table(user_id uuid, attempt integer)
language sql
security definer
set search_path = ''
as $$
  with candidates as (
    select lifecycle.user_id
    from public.account_lifecycle lifecycle
    where (
      lifecycle.status = 'pending_deletion'
      and lifecycle.deletion_scheduled_for <= clock_timestamp()
      and coalesce(lifecycle.deletion_next_attempt_at, lifecycle.deletion_scheduled_for) <= clock_timestamp()
    ) or (
      lifecycle.status = 'deletion_processing'
      and lifecycle.deletion_processing_started_at <= clock_timestamp() - interval '30 minutes'
    )
    order by coalesce(lifecycle.deletion_next_attempt_at, lifecycle.deletion_scheduled_for)
    for update skip locked
    limit greatest(1, least(coalesce(p_limit, 10), 50))
  ),
  claimed as (
    update public.account_lifecycle lifecycle
    set status = 'deletion_processing',
        deletion_processing_started_at = clock_timestamp(),
        deletion_attempts = lifecycle.deletion_attempts + 1,
        deletion_next_attempt_at = null,
        deletion_last_error = null,
        updated_at = clock_timestamp()
    from candidates
    where lifecycle.user_id = candidates.user_id
    returning lifecycle.user_id, lifecycle.deletion_attempts
  )
  select claimed.user_id, claimed.deletion_attempts
  from claimed;
$$;

revoke all on function private.claim_due_account_deletions(integer) from public, anon, authenticated;
grant execute on function private.claim_due_account_deletions(integer) to service_role;

create or replace function private.verify_account_deletion_cron_token(p_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p_token = secret.decrypted_secret
     from vault.decrypted_secrets secret
     where secret.name = 'account_deletion_cron_token'),
    false
  );
$$;

revoke all on function private.verify_account_deletion_cron_token(text) from public, anon, authenticated;
grant execute on function private.verify_account_deletion_cron_token(text) to service_role;

do $$
begin
  if not exists (select 1 from vault.secrets where name = 'account_deletion_cron_token') then
    perform vault.create_secret(
      encode(extensions.gen_random_bytes(32), 'hex'),
      'account_deletion_cron_token',
      'Internal authentication token for the scheduled account deletion worker'
    );
  end if;
end
$$;

select cron.schedule(
  'mcdp-process-account-deletions',
  '*/5 * * * *',
  $job$
    select net.http_post(
      url := 'https://cobuiispbwqilatkukbp.supabase.co/functions/v1/mcdp-process-account-deletions',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', 'sb_publishable_9pGk6MROuJ3NkwrpyXdcA_xQE-snTQ',
        'x-cron-token', (
          select decrypted_secret
          from vault.decrypted_secrets
          where name = 'account_deletion_cron_token'
        )
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 10000
    );
  $job$
);
