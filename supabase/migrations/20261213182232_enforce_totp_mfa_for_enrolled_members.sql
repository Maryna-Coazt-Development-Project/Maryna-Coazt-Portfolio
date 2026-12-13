-- Enforce AAL2 for users who have enrolled a verified TOTP factor.
-- Users without MFA retain the existing authentication behavior.
create policy "Require MFA for enrolled members"
on public.profiles
as restrictive for all to authenticated
using (
  not exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified')
  or (select auth.jwt()->>'aal') = 'aal2'
)
with check (
  not exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified')
  or (select auth.jwt()->>'aal') = 'aal2'
);

create policy "Require MFA for enrolled members"
on public.member_profiles
as restrictive for all to authenticated
using (
  not exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified')
  or (select auth.jwt()->>'aal') = 'aal2'
)
with check (
  not exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified')
  or (select auth.jwt()->>'aal') = 'aal2'
);

create policy "Require MFA for enrolled members"
on public.member_public_profiles
as restrictive for all to authenticated
using (
  not exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified')
  or (select auth.jwt()->>'aal') = 'aal2'
)
with check (
  not exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified')
  or (select auth.jwt()->>'aal') = 'aal2'
);

create policy "Require MFA for enrolled members"
on storage.objects
as restrictive for all to authenticated
using (
  bucket_id <> 'member-avatars'
  or not exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified')
  or (select auth.jwt()->>'aal') = 'aal2'
)
with check (
  bucket_id <> 'member-avatars'
  or not exists (select 1 from auth.mfa_factors where user_id = (select auth.uid()) and status = 'verified')
  or (select auth.jwt()->>'aal') = 'aal2'
);
