create or replace function public.list_user_storage_objects(p_user_id uuid)
returns table(bucket_id text, name text)
language sql
security invoker
set search_path = ''
as $$
  select * from private.list_user_storage_objects(p_user_id);
$$;

create or replace function public.claim_due_account_deletions(p_limit integer default 10)
returns table(user_id uuid, attempt integer)
language sql
security invoker
set search_path = ''
as $$
  select * from private.claim_due_account_deletions(p_limit);
$$;

create or replace function public.verify_account_deletion_cron_token(p_token text)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  select private.verify_account_deletion_cron_token(p_token);
$$;

revoke all on function public.list_user_storage_objects(uuid) from public, anon, authenticated;
revoke all on function public.claim_due_account_deletions(integer) from public, anon, authenticated;
revoke all on function public.verify_account_deletion_cron_token(text) from public, anon, authenticated;
grant execute on function public.list_user_storage_objects(uuid) to service_role;
grant execute on function public.claim_due_account_deletions(integer) to service_role;
grant execute on function public.verify_account_deletion_cron_token(text) to service_role;
