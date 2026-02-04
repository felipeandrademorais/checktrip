-- Clearer error message when inviting by email (user not in profiles yet)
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
    raise exception 'No account found with this email. The person must sign up and open the app at least once before you can invite them.';
  end if;

  insert into public.trip_participants (trip_id, user_id, role)
  values (p_trip_id, v_invited_id, 'MEMBER')
  on conflict (trip_id, user_id) do nothing;
end;
$$;
