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
        'apikey', 'sb_publishable_9pGk6MRO_UjN3kwrpyXdcA_xQE-snTQ',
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
