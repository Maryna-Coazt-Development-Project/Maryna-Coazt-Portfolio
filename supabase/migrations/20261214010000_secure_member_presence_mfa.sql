create policy "MCDP presence requires MFA for enrolled members"
on realtime.messages as restrictive
for all to authenticated
using (
  (select realtime.topic()) <> 'mcdp:presence'
  or not exists (
    select 1 from auth.mfa_factors
    where user_id = (select auth.uid()) and status = 'verified'
  )
  or ((select auth.jwt()) ->> 'aal') = 'aal2'
)
with check (
  (select realtime.topic()) <> 'mcdp:presence'
  or not exists (
    select 1 from auth.mfa_factors
    where user_id = (select auth.uid()) and status = 'verified'
  )
  or ((select auth.jwt()) ->> 'aal') = 'aal2'
);
