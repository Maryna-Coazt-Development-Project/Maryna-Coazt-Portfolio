create or replace function public.enforce_google_identity_email(event jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  target_user_id uuid;
  account_email text;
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
      and (
        lower(coalesce(i.identity_data->>'email', '')) <> account_email
        or lower(coalesce(i.identity_data->>'email_verified', 'false')) <> 'true'
      )
  )
  into has_invalid_google_identity;

  if has_invalid_google_identity then
    return jsonb_build_object(
      'error',
      jsonb_build_object(
        'http_code', 403,
        'message', 'Google must provide a verified email matching the MCDP account email.'
      )
    );
  end if;

  return event;
end;
$function$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.enforce_google_identity_email(jsonb) to supabase_auth_admin;
revoke all on function public.enforce_google_identity_email(jsonb) from public, anon, authenticated;
