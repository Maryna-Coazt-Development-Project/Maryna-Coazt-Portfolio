create or replace function private.guard_profile_username_change()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (new.username is distinct from old.username
      or new.username_changed_at is distinct from old.username_changed_at)
     and current_user not in ('service_role', 'postgres') then
    raise exception 'Username changes must use the verified username-change service.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke all on function private.guard_profile_username_change() from public, anon, authenticated;

drop trigger if exists profiles_guard_username_change on public.profiles;
create trigger profiles_guard_username_change
before update on public.profiles
for each row execute function private.guard_profile_username_change();
