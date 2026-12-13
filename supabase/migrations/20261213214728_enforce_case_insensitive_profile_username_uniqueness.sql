create unique index if not exists profiles_username_lower_unique_idx
on public.profiles (lower(username))
where username is not null and btrim(username) <> '';

create unique index if not exists member_public_profiles_username_lower_unique_idx
on public.member_public_profiles (lower(username))
where username is not null and btrim(username) <> '';
