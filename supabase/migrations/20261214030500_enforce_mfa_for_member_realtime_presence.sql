-- Require AAL2 for authenticated members on the MCDP presence topic.
-- Other Realtime topics are not changed by this policy.

drop policy if exists "MCDP presence requires MFA for enrolled members" on realtime.messages;
create policy "MCDP presence requires AAL2 for all authenticated members"
on realtime.messages as restrictive for all to authenticated
using (
  (select realtime.topic()) <> 'mcdp:presence'
  or (select auth.jwt() ->> 'aal') = 'aal2'
)
with check (
  (select realtime.topic()) <> 'mcdp:presence'
  or (select auth.jwt() ->> 'aal') = 'aal2'
);
