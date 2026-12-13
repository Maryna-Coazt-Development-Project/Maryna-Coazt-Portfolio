create or replace function public.enforce_google_identity_email(event jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  target_user_id uuid;
  account_email text;
  has_verified_provider boolean;
  token_claims jsonb;
begin
  target_user_id := nullif(event->>'user_id', '')::uuid;
  token_claims := coalesce(event->'claims', '{}'::jsonb);
  account_email := lower(btrim(coalesce(token_claims->>'email', '')));

  select exists (
    select 1
    from auth.identities i
    where i.user_id = target_user_id
      and i.provider in ('google', 'discord')
      and lower(btrim(coalesce(i.identity_data->>'email', ''))) = account_email
      and (
        (i.provider = 'google' and lower(coalesce(i.identity_data->>'email_verified', 'false')) = 'true')
        or
        (i.provider = 'discord' and (
          lower(coalesce(i.identity_data->>'verified', 'false')) = 'true'
          or lower(coalesce(i.identity_data->>'email_verified', 'false')) = 'true'
        ))
      )
  ) into has_verified_provider;

  token_claims := jsonb_set(token_claims, '{mcdp_identity_verified}', to_jsonb(has_verified_provider), true);
  event := jsonb_set(event, '{claims}', token_claims, true);
  return event;
end;
$function$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.enforce_google_identity_email(jsonb) to supabase_auth_admin;
revoke all on function public.enforce_google_identity_email(jsonb) from public, anon, authenticated;

drop policy if exists "Require AAL2 for all authenticated profile access" on public.profiles;
create policy "Require AAL2 and verified provider for profile access" on public.profiles as restrictive for all to authenticated
using (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true')
with check (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true');

drop policy if exists "Require AAL2 for all authenticated member profile access" on public.member_profiles;
create policy "Require AAL2 and verified provider for member profile access" on public.member_profiles as restrictive for all to authenticated
using (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true')
with check (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true');

drop policy if exists "Require AAL2 for all authenticated public profile access" on public.member_public_profiles;
create policy "Require AAL2 and verified provider for published profile access" on public.member_public_profiles as restrictive for all to authenticated
using (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true')
with check (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true');

drop policy if exists "Require AAL2 for all authenticated activity settings access" on public.member_activity_settings;
create policy "Require AAL2 and verified provider for activity settings access" on public.member_activity_settings as restrictive for all to authenticated
using (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true')
with check (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true');

drop policy if exists "Require AAL2 for member avatar storage access" on storage.objects;
create policy "Require AAL2 and verified provider for member avatar storage access" on storage.objects as restrictive for all to authenticated
using (bucket_id <> 'member-avatars' or (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true'))
with check (bucket_id <> 'member-avatars' or (((select auth.jwt()) ->> 'aal') = 'aal2' and ((select auth.jwt()) ->> 'mcdp_identity_verified') = 'true'));
