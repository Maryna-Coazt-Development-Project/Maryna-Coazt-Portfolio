alter table public.profiles
  add column if not exists avatar_background text not null default 'midnight',
  add column if not exists banner_background text not null default 'midnight';

alter table public.profiles
  drop constraint if exists profiles_avatar_background_check,
  add constraint profiles_avatar_background_check
    check (avatar_background in ('midnight','daylight','evergreen','amethyst')),
  drop constraint if exists profiles_banner_background_check,
  add constraint profiles_banner_background_check
    check (banner_background in ('midnight','daylight','evergreen','amethyst'));
