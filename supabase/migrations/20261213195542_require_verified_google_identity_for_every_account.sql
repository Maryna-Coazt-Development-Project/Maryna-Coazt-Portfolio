create or replace function public.enforce_google_identity_email(event jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $function$
declare
  target_user_id uuid;
  account_email text;
  has_valid_google_identity boolean;
  has_invalid_google_identity boolean;
begin
  target_user_id := nullif(event->>'user_id', '')::uuid;

  select lower(u.email)
    into account_email
  from auth.users u
  where u.id = target_user_id;

  if account_email is null then
    return jsonb_build_object(
      'error',
      jsonb_build_object(
        'http_code', 403,
        'message', 'MCDP could not verify the account email.'
      )
    );
  end if;

  select exists (
    select 1
    from auth.identities i
    where i.user_id = target_user_id
      and i.provider = 'google'
      and lower(coalesce(i.identity_data->>'email', '')) = account_email
      and lower(coalesce(i.identity_data->>'email_verified', 'false')) = 'true'
  )
  into has_valid_google_identity;

  select exists (
    select 1
    from auth.identities i
    where i.user_id = target_user_id
      and i.provider = 'google'
      and (
        lower(coalesce(i.identity_data->>'email', '')) <> account_email
        or lower(coalesce(i.identity_data->>'email_verified', 'false')) <> 'true'
      )
  )
  into has_invalid_google_identity;

  if not has_valid_google_identity or has_invalid_google_identity then
    return jsonb_build_object(
      'error',
      jsonb_build_object(
        'http_code', 403,
        'message', 'Connect Google with a verified email matching your MCDP account before signing in.'
      )
    );
  end if;

  return event;
end;
$function$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.enforce_google_identity_email(jsonb) to supabase_auth_admin;
revoke execute on function public.enforce_google_identity_email(jsonb) from public, anon, authenticated;
