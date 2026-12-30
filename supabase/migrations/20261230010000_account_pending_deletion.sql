alter table public.account_lifecycle
  add column if not exists deletion_requested_at timestamptz,
  add column if not exists deletion_scheduled_for timestamptz;

alter table public.account_lifecycle
  drop constraint if exists account_lifecycle_status_check,
  drop constraint if exists account_lifecycle_status_timestamp_check;

alter table public.account_lifecycle
  add constraint account_lifecycle_status_check
    check (status in ('active', 'disabled', 'pending_deletion')),
  add constraint account_lifecycle_status_timestamp_check
    check (
      (status = 'disabled' and disabled_at is not null and deletion_requested_at is null and deletion_scheduled_for is null)
      or (status = 'active' and disabled_at is null and deletion_requested_at is null and deletion_scheduled_for is null)
      or (status = 'pending_deletion' and disabled_at is null and deletion_requested_at is not null and deletion_scheduled_for = deletion_requested_at + interval '7 days')
    ),
  add constraint account_lifecycle_deletion_deadline_check
    check (deletion_scheduled_for is null or deletion_scheduled_for > deletion_requested_at);

create index if not exists account_lifecycle_pending_deletion_deadline_idx
  on public.account_lifecycle (deletion_scheduled_for)
  where status = 'pending_deletion';
