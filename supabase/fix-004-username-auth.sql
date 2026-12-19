-- Username + password sign-in.
--
-- Why: Supabase's built-in test email sender is rate-limited to a
-- handful of emails per hour, so the email-link sign-in locks visitors
-- out once that's used up. Username + password needs no outbound email
-- at all, so it isn't affected (magic-link / Google sign-in stay in the
-- code for later, once a real SMTP provider is connected).
--
-- A username always maps to a real row in auth.users — for a brand-new
-- signup the app makes up an unreachable address like
-- "anbesaw@users.geez-app.invalid"; for someone who already has a real
-- email account (e.g. from the old magic-link flow) it's their real
-- address. Either way, sign-in needs to turn "username" into that email
-- before calling signInWithPassword, and profiles is only readable by
-- its own owner (see setup.sql), so that lookup goes through this
-- SECURITY DEFINER function rather than a broader select policy.

alter table public.profiles add column username text;

-- Lowercase letters, digits, underscore; 3-20 chars. The app lowercases
-- before saving, so this is really just a sanity check against bad data.
alter table public.profiles
  add constraint profiles_username_format_check
  check (username is null or username ~ '^[a-z0-9_]{3,20}$');

-- One username per app, case-insensitively.
create unique index profiles_username_lower_idx on public.profiles (lower(username));

-- Let a signed-in learner set their own username (alongside the
-- display_name/phone they could already change). The format check and
-- the unique index above are what actually keep it sane — this only
-- grants the column, same as the existing display_name/phone grant in
-- setup.sql.
grant update (username) on public.profiles to authenticated;

-- handle_new_user now also carries over a username, when the signup
-- provided one (new.raw_user_meta_data->>'username').
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, phone, display_name, username)
  values (
    new.id,
    new.email,
    new.phone,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    nullif(lower(new.raw_user_meta_data->>'username'), '')
  );
  return new;
end;
$$;

-- Given a username, returns the auth email behind it (or null). Used
-- only to resolve "username" to an email right before signInWithPassword
-- — it never exposes anything beyond that one string, and only for a
-- username that's actually registered.
create or replace function public.email_for_username(p_username text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select u.email
  from auth.users u
  join public.profiles p on p.id = u.id
  where lower(p.username) = lower(p_username)
  limit 1;
$$;

revoke all on function public.email_for_username(text) from public;
grant execute on function public.email_for_username(text) to anon, authenticated;
