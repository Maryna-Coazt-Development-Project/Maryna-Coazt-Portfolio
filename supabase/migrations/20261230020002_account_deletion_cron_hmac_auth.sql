create or replace function private.verify_account_deletion_cron_signature(
  p_timestamp bigint,
  p_signature text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    abs(extract(epoch from clock_timestamp())::bigint - p_timestamp) <= 120
    and lower(p_signature) = encode(
      extensions.hmac(
        convert_to(p_timestamp::text, 'UTF8'),
        convert_to(secret.decrypted_secret, 'UTF8'),
        'sha256'
      ),
      'hex'
    ),
    false
  )
  from vault.decrypted_secrets secret
  where secret.name = 'account_deletion_cron_token';
$$;

revoke all on function private.verify_account_deletion_cron_signature(bigint, text) from public, anon, authenticated;
grant execute on function private.verify_account_deletion_cron_signature(bigint, text) to service_role;

create or replace function public.verify_account_deletion_cron_signature(
  p_timestamp bigint,
  p_signature text
)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  select private.verify_account_deletion_cron_signature(p_timestamp, p_signature);
$$;

revoke all on function public.verify_account_deletion_cron_signature(bigint, text) from public, anon, authenticated;
grant execute on function public.verify_account_deletion_cron_signature(bigint, text) to service_role;

revoke all on function public.verify_account_deletion_cron_token(text) from public, anon, authenticated, service_role;
drop function public.verify_account_deletion_cron_token(text);
revoke all on function private.verify_account_deletion_cron_token(text) from public, anon, authenticated, service_role;
drop function private.verify_account_deletion_cron_token(text);

select cron.unschedule(jobid)
from cron.job
where jobname = 'mcdp-process-account-deletions';

select cron.schedule(
  'mcdp-process-account-deletions',
  '*/5 * * * *',
  $job$
    with request_auth as (
      select
        floor(extract(epoch from clock_timestamp()))::bigint as request_timestamp,
        decrypted_secret
      from vault.decrypted_secrets
      where name = 'account_deletion_cron_token'
    )
    select net.http_post(
      url := 'https://cobuiispbwqilatkukbp.supabase.co/functions/v1/mcdp-process-account-deletions',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', 'sb_publishable_9pGk6MROuJ3NkwrpyXdcA_xQE-snTQ',
        'x-cron-timestamp', request_auth.request_timestamp::text,
        'x-cron-signature', encode(
          extensions.hmac(
            convert_to(request_auth.request_timestamp::text, 'UTF8'),
            convert_to(request_auth.decrypted_secret, 'UTF8'),
            'sha256'
          ),
          'hex'
        )
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 10000
    )
    from request_auth;
  $job$
);
