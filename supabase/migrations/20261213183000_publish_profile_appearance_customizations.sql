alter table public.member_public_profiles
  add column if not exists profile_accent_color text not null default '#B89A62',
  add column if not exists avatar_frame text not null default 'none',
  add column if not exists profile_card_style text not null default 'classic';

alter table public.member_public_profiles
  add constraint member_public_profiles_accent_color_check
    check (profile_accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  add constraint member_public_profiles_avatar_frame_check
    check (avatar_frame in ('none','gold','silver','gradient')),
  add constraint member_public_profiles_card_style_check
    check (profile_card_style in ('classic','minimal','glass'));

create or replace function public.sync_member_public_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.is_public then
    insert into public.member_public_profiles (
      id, username, display_name, avatar_path, bio, website_url, banner_path,
      profile_accent_color, avatar_frame, profile_card_style, updated_at
    ) values (
      new.id,
      case when new.show_username then new.username else null end,
      case when new.show_display_name then new.display_name else null end,
      case when new.show_avatar then new.avatar_path else null end,
      case when new.show_bio then new.bio else null end,
      case when new.show_website then new.website_url else null end,
      case when new.show_banner then new.banner_path else null end,
      new.profile_accent_color, new.avatar_frame, new.profile_card_style, now()
    )
    on conflict (id) do update set
      username = excluded.username, display_name = excluded.display_name,
      avatar_path = excluded.avatar_path, bio = excluded.bio,
      website_url = excluded.website_url, banner_path = excluded.banner_path,
      profile_accent_color = excluded.profile_accent_color,
      avatar_frame = excluded.avatar_frame, profile_card_style = excluded.profile_card_style,
      updated_at = now();
  else
    delete from public.member_public_profiles where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists sync_member_public_profile_after_profile_change on public.profiles;
create trigger sync_member_public_profile_after_profile_change
after insert or update of
  username, display_name, avatar_path, bio, website_url, banner_path,
  profile_accent_color, avatar_frame, profile_card_style,
  is_public, show_display_name, show_username, show_avatar, show_bio,
  show_website, show_banner
on public.profiles for each row execute function public.sync_member_public_profile();

update public.profiles set profile_accent_color = profile_accent_color;
