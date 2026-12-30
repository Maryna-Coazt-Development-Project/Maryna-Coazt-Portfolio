alter table public.profiles
  add column if not exists username_changed_at timestamptz;

create or replace function public.change_profile_username(p_user_id uuid, p_username text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_changed_at timestamptz;
  v_current_username text;
begin
  if p_user_id is null or p_username is null
     or p_username !~ '^[a-z][a-z0-9_]{2,23}$' then
    return jsonb_build_object('success', false, 'error', 'invalid_username');
  end if;

  select username, username_changed_at
    into v_current_username, v_changed_at
    from public.profiles
   where id = p_user_id
   for update;

  if not found then
    return jsonb_build_object('success', false, 'error', 'profile_not_found');
  end if;

  if lower(coalesce(v_current_username, '')) = lower(p_username) then
    return jsonb_build_object('success', false, 'error', 'username_unchanged');
  end if;

  if v_changed_at is not null and v_changed_at > now() - interval '7 days' then
    return jsonb_build_object(
      'success', false,
      'error', 'cooldown_active',
      'username_changed_at', v_changed_at,
      'available_at', v_changed_at + interval '7 days'
    );
  end if;

  update public.profiles
     set username = p_username,
         username_changed_at = now()
   where id = p_user_id;

  return jsonb_build_object(
    'success', true,
    'username', p_username,
    'username_changed_at', now(),
    'available_at', now() + interval '7 days'
  );
exception
  when unique_violation then
    return jsonb_build_object('success', false, 'error', 'username_taken');
end;
$$;

revoke all on function public.change_profile_username(uuid, text) from public, anon, authenticated;
grant execute on function public.change_profile_username(uuid, text) to service_role;
