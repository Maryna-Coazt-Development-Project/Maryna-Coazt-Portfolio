create or replace function private.transition_account_lifecycle(
  p_user_id uuid,
  p_action text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_lifecycle public.account_lifecycle%rowtype;
  v_current_status text;
  v_deadline timestamptz;
  v_error text;
begin
  if p_user_id is null then
    return jsonb_build_object('success', false, 'error', 'Invalid account.');
  end if;

  case p_action
    when 'disable' then
      insert into public.account_lifecycle (
        user_id, status, disabled_at, deletion_requested_at,
        deletion_scheduled_for, deletion_processing_started_at,
        deletion_next_attempt_at, deletion_attempts, deletion_last_error, updated_at
      ) values (
        p_user_id, 'disabled', v_now, null, null, null, null, 0, null, v_now
      )
      on conflict (user_id) do update set
        status = 'disabled',
        disabled_at = excluded.disabled_at,
        deletion_requested_at = null,
        deletion_scheduled_for = null,
        deletion_processing_started_at = null,
        deletion_next_attempt_at = null,
        deletion_attempts = 0,
        deletion_last_error = null,
        updated_at = excluded.updated_at
      where public.account_lifecycle.status = 'active'
      returning * into v_lifecycle;

    when 'restore' then
      update public.account_lifecycle
      set status = 'active',
          disabled_at = null,
          deletion_requested_at = null,
          deletion_scheduled_for = null,
          deletion_processing_started_at = null,
          deletion_next_attempt_at = null,
          deletion_attempts = 0,
          deletion_last_error = null,
          updated_at = v_now
      where user_id = p_user_id and status = 'disabled'
      returning * into v_lifecycle;

    when 'request_delete' then
      insert into public.account_lifecycle (
        user_id, status, disabled_at, deletion_requested_at,
        deletion_scheduled_for, deletion_processing_started_at,
        deletion_next_attempt_at, deletion_attempts, deletion_last_error, updated_at
      ) values (
        p_user_id, 'pending_deletion', null, v_now,
        v_now + interval '7 days', null, null, 0, null, v_now
      )
      on conflict (user_id) do update set
        status = 'pending_deletion',
        disabled_at = null,
        deletion_requested_at = excluded.deletion_requested_at,
        deletion_scheduled_for = excluded.deletion_scheduled_for,
        deletion_processing_started_at = null,
        deletion_next_attempt_at = null,
        deletion_attempts = 0,
        deletion_last_error = null,
        updated_at = excluded.updated_at
      where public.account_lifecycle.status = 'active'
      returning * into v_lifecycle;

    when 'cancel_delete' then
      update public.account_lifecycle
      set status = 'active',
          disabled_at = null,
          deletion_requested_at = null,
          deletion_scheduled_for = null,
          deletion_processing_started_at = null,
          deletion_next_attempt_at = null,
          deletion_attempts = 0,
          deletion_last_error = null,
          updated_at = v_now
      where user_id = p_user_id
        and status = 'pending_deletion'
        and deletion_processing_started_at is null
        and deletion_scheduled_for > v_now
      returning * into v_lifecycle;

    else
      return jsonb_build_object('success', false, 'error', 'Unsupported account lifecycle action.');
  end case;

  if v_lifecycle.user_id is null then
    select status, deletion_scheduled_for
      into v_current_status, v_deadline
    from public.account_lifecycle
    where user_id = p_user_id;

    if p_action = 'disable' then
      v_error := case
        when v_current_status = 'pending_deletion' then 'Cancel the pending deletion before disabling this account.'
        when v_current_status = 'disabled' then 'This account is already disabled.'
        when v_current_status in ('deletion_processing', 'deleted') then 'This account can no longer be disabled.'
        else 'This account cannot be disabled in its current state.'
      end;
    elsif p_action = 'restore' then
      v_error := 'Only a disabled account can be restored.';
    elsif p_action = 'request_delete' then
      v_error := case
        when v_current_status = 'pending_deletion' then 'A deletion request is already pending.'
        when v_current_status = 'disabled' then 'Restore your disabled account before requesting deletion.'
        when v_current_status in ('deletion_processing', 'deleted') then 'This account is already being permanently deleted.'
        else 'This account cannot be deleted in its current state.'
      end;
    elsif p_action = 'cancel_delete' then
      v_error := case
        when v_current_status = 'pending_deletion' and v_deadline <= v_now then 'The seven-day cancellation period has ended. The deletion is awaiting processing.'
        when v_current_status = 'deletion_processing' then 'Deletion processing has already started and can no longer be cancelled.'
        else 'There is no pending deletion request to cancel.'
      end;
    end if;

    return jsonb_build_object(
      'success', false,
      'status', coalesce(v_current_status, 'active'),
      'error', v_error
    );
  end if;

  return jsonb_build_object(
    'success', true,
    'status', v_lifecycle.status,
    'deletion_requested_at', v_lifecycle.deletion_requested_at,
    'deletion_scheduled_for', v_lifecycle.deletion_scheduled_for
  );
end;
$$;

revoke all on function private.transition_account_lifecycle(uuid, text) from public, anon, authenticated;
grant execute on function private.transition_account_lifecycle(uuid, text) to service_role;

create or replace function public.transition_account_lifecycle(
  p_user_id uuid,
  p_action text
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  select private.transition_account_lifecycle(p_user_id, p_action);
$$;

revoke all on function public.transition_account_lifecycle(uuid, text) from public, anon, authenticated;
grant execute on function public.transition_account_lifecycle(uuid, text) to service_role;
