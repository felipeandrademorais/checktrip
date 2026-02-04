-- 1) Backfill profiles from auth.users so existing users (e.g. who signed in before
--    sync_my_profile or before the app called it) appear in profiles and can be invited.
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do update set email = excluded.email;

-- 2) Trigger so every new signup gets a profiles row automatically (no dependency on app).
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
