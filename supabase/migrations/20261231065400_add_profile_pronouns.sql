alter table public.profiles
  add column if not exists pronouns text;

alter table public.profiles
  drop constraint if exists profiles_pronouns_length_check,
  add constraint profiles_pronouns_length_check
    check (pronouns is null or char_length(pronouns) between 1 and 40);
