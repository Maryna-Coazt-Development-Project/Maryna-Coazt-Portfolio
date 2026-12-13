-- Require an AAL2 session for every authenticated access to member profile,
-- activity settings, and member avatar storage. Users must enroll in TOTP MFA
-- through Supabase Auth before these protected resources become available.

drop policy if exists "Require MFA for enrolled members" on public.profiles;
create policy "Require AAL2 for all authenticated profile access"
on public.profiles as restrictive for all to authenticated
using ((select auth.jwt() ->> 'aal') = 'aal2')
with check ((select auth.jwt() ->> 'aal') = 'aal2');

drop policy if exists "Require MFA for enrolled members" on public.member_profiles;
create policy "Require AAL2 for all authenticated member profile access"
on public.member_profiles as restrictive for all to authenticated
using ((select auth.jwt() ->> 'aal') = 'aal2')
with check ((select auth.jwt() ->> 'aal') = 'aal2');

drop policy if exists "Require MFA for enrolled members" on public.member_public_profiles;
create policy "Require AAL2 for all authenticated public profile access"
on public.member_public_profiles as restrictive for all to authenticated
using ((select auth.jwt() ->> 'aal') = 'aal2')
with check ((select auth.jwt() ->> 'aal') = 'aal2');

drop policy if exists "Require MFA for enrolled members" on public.member_activity_settings;
create policy "Require AAL2 for all authenticated activity settings access"
on public.member_activity_settings as restrictive for all to authenticated
using ((select auth.jwt() ->> 'aal') = 'aal2')
with check ((select auth.jwt() ->> 'aal') = 'aal2');

drop policy if exists "Require MFA for enrolled members" on storage.objects;
create policy "Require AAL2 for member avatar storage access"
on storage.objects as restrictive for all to authenticated
using (
  bucket_id <> 'member-avatars'
  or (select auth.jwt() ->> 'aal') = 'aal2'
)
with check (
  bucket_id <> 'member-avatars'
  or (select auth.jwt() ->> 'aal') = 'aal2'
);
