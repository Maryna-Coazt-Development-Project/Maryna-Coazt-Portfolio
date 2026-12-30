alter table public.profiles
  add column if not exists profile_frame text not null default 'none',
  add column if not exists profile_effect text not null default 'none';

alter table public.profiles
  drop constraint if exists profiles_profile_frame_check,
  add constraint profiles_profile_frame_check
    check (profile_frame in ('none','orbit','halo','laurel','circuit','floral','crown')),
  drop constraint if exists profiles_profile_effect_check,
  add constraint profiles_profile_effect_check
    check (profile_effect in ('none','aurora','stardust','ember','ocean','sakura','electric'));
