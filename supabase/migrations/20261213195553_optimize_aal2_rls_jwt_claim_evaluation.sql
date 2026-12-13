alter policy "Require AAL2 for all authenticated profile access"
on public.profiles
using (((select auth.jwt()) ->> 'aal') = 'aal2')
with check (((select auth.jwt()) ->> 'aal') = 'aal2');

alter policy "Require AAL2 for all authenticated member profile access"
on public.member_profiles
using (((select auth.jwt()) ->> 'aal') = 'aal2')
with check (((select auth.jwt()) ->> 'aal') = 'aal2');

alter policy "Require AAL2 for all authenticated public profile access"
on public.member_public_profiles
using (((select auth.jwt()) ->> 'aal') = 'aal2')
with check (((select auth.jwt()) ->> 'aal') = 'aal2');

alter policy "Require AAL2 for all authenticated activity settings access"
on public.member_activity_settings
using (((select auth.jwt()) ->> 'aal') = 'aal2')
with check (((select auth.jwt()) ->> 'aal') = 'aal2');
