-- Profiles table for looking up users by email (invite flow)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text
);

create unique index if not exists idx_profiles_email on public.profiles(email);

alter table public.profiles enable row level security;

create policy "profiles_select" on public.profiles
  for select to authenticated using (true);

-- Sync email from auth.users (run once for existing users; new users via trigger)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

-- Sync own profile (call from app after login so profiles has current user's email)
create or replace function public.sync_my_profile(p_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return; end if;
  insert into public.profiles (id, email)
  values (auth.uid(), nullif(trim(p_email), ''))
  on conflict (id) do update set email = excluded.email;
end;
$$;

grant execute on function public.sync_my_profile(text) to authenticated;

-- Invite user by email (owner only)
create or replace function public.invite_by_email(p_trip_id uuid, p_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner_id uuid;
  v_invited_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select owner_id into v_owner_id from public.trips where id = p_trip_id;
  if v_owner_id is null then
    raise exception 'trip not found';
  end if;
  if v_owner_id != auth.uid() then
    raise exception 'only the trip owner can invite';
  end if;

  select id into v_invited_id from public.profiles where lower(trim(email)) = lower(trim(p_email));
  if v_invited_id is null then
    raise exception 'User not found with that email';
  end if;

  insert into public.trip_participants (trip_id, user_id, role)
  values (p_trip_id, v_invited_id, 'MEMBER')
  on conflict (trip_id, user_id) do nothing;
end;
$$;

grant execute on function public.invite_by_email(uuid, text) to authenticated;
