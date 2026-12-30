alter table public.profiles
  add column if not exists display_name_font text not null default 'gg-sans',
  add column if not exists display_name_effect text not null default 'solid',
  add column if not exists display_name_color text not null default '#f1f1f1',
  add column if not exists display_name_secondary_color text not null default '#8b8fff';

alter table public.profiles
  drop constraint if exists profiles_display_name_font_check,
  add constraint profiles_display_name_font_check
    check (display_name_font in ('gg-sans','tempo','sakura','jellybean','modern','medieval','8bit','vampyre','monkey-bars','mainframe','headbang','journal')),
  drop constraint if exists profiles_display_name_effect_check,
  add constraint profiles_display_name_effect_check
    check (display_name_effect in ('solid','gradient','neon','toon','pop','gummy','prism')),
  drop constraint if exists profiles_display_name_color_check,
  add constraint profiles_display_name_color_check
    check (display_name_color ~ '^#[0-9A-Fa-f]{6}$'),
  drop constraint if exists profiles_display_name_secondary_color_check,
  add constraint profiles_display_name_secondary_color_check
    check (display_name_secondary_color ~ '^#[0-9A-Fa-f]{6}$');
