drop policy if exists "Service role manages account lifecycle" on public.account_lifecycle;
create policy "Service role manages account lifecycle"
on public.account_lifecycle
for all
to service_role
using (true)
with check (true);