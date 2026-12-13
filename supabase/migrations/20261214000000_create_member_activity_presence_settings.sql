create table if not exists public.member_activity_settings (
  id uuid primary key references auth.users(id) on delete cascade,
  presence_mode text not null default 'online'
    check (presence_mode in ('online','dnd','invisible')),
  custom_status text not null default ''
    check (char_length(custom_status) <= 80),
  custom_emoji text not null default ''
    check (char_length(custom_emoji) <= 8),
  updated_at timestamptz not null default now()
);

alter table public.member_activity_settings enable row level security;

revoke all on public.member_activity_settings from anon, authenticated;
grant select, insert, update on public.member_activity_settings to authenticated;

create policy "Members can read their own activity settings"
on public.member_activity_settings for select to authenticated
using ((select auth.uid()) = id);

create policy "Members can create their own activity settings"
on public.member_activity_settings for insert to authenticated
with check ((select auth.uid()) = id);

create policy "Members can update their own activity settings"
on public.member_activity_settings for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Require MFA for enrolled members"
on public.member_activity_settings as restrictive
for all to authenticated
using (
  not exists (
    select 1 from auth.mfa_factors
    where user_id = (select auth.uid()) and status = 'verified'
  )
  or ((select auth.jwt()) ->> 'aal') = 'aal2'
)
with check (
  not exists (
    select 1 from auth.mfa_factors
    where user_id = (select auth.uid()) and status = 'verified'
  )
  or ((select auth.jwt()) ->> 'aal') = 'aal2'
);

create policy "MCDP members can receive presence"
on realtime.messages for select to authenticated
using (extension = 'presence' and realtime.topic() = 'mcdp:presence');

create policy "MCDP members can publish presence"
on realtime.messages for insert to authenticated
with check (extension = 'presence' and realtime.topic() = 'mcdp:presence');
