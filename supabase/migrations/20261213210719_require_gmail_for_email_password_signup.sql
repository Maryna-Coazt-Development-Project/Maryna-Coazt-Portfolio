create or replace function public.enforce_gmail_for_email_signup()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if lower(coalesce(new.raw_app_meta_data->>'provider', '')) = 'email'
     and lower(coalesce(new.email, '')) !~ '@gmail[.]com$' then
    raise exception using
      errcode = '23514',
      message = 'MCDP email registration only accepts Gmail addresses.';
  end if;
  return new;
end;
$function$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.enforce_gmail_for_email_signup() to supabase_auth_admin;
revoke all on function public.enforce_gmail_for_email_signup() from public, anon, authenticated;

drop trigger if exists mcdp_require_gmail_for_email_signup on auth.users;
create trigger mcdp_require_gmail_for_email_signup
before insert on auth.users
for each row
execute function public.enforce_gmail_for_email_signup();
