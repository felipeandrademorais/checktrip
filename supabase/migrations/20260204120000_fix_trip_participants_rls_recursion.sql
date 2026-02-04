-- Fix infinite recursion in RLS: policies on trip_participants (and others) must not
-- query trip_participants from within its own policy. Use a SECURITY DEFINER function.

create or replace function public.get_my_trip_ids()
returns setof uuid
language sql
security definer
set search_path = public
stable
as $$
  select trip_id from public.trip_participants where user_id = auth.uid();
$$;

-- Drop and recreate trip_participants policies to use get_my_trip_ids() or trips.owner_id
drop policy if exists "trip_participants_select" on public.trip_participants;
create policy "trip_participants_select" on public.trip_participants
  for select using (trip_id in (select public.get_my_trip_ids()));

drop policy if exists "trip_participants_delete" on public.trip_participants;
create policy "trip_participants_delete" on public.trip_participants
  for delete using (
    exists (select 1 from public.trips t where t.id = trip_participants.trip_id and t.owner_id = auth.uid())
  );

-- trips: use get_my_trip_ids() instead of subquery on trip_participants
drop policy if exists "trips_select" on public.trips;
create policy "trips_select" on public.trips
  for select using (id in (select public.get_my_trip_ids()));

drop policy if exists "trips_update" on public.trips;
create policy "trips_update" on public.trips
  for update using (id in (select public.get_my_trip_ids()));

drop policy if exists "trips_delete" on public.trips;
create policy "trips_delete" on public.trips
  for delete using (
    id in (select public.get_my_trip_ids()) and owner_id = auth.uid()
  );

-- checklist_categories: use get_my_trip_ids()
drop policy if exists "checklist_categories_select" on public.checklist_categories;
create policy "checklist_categories_select" on public.checklist_categories
  for select using (trip_id in (select public.get_my_trip_ids()));

drop policy if exists "checklist_categories_insert" on public.checklist_categories;
create policy "checklist_categories_insert" on public.checklist_categories
  for insert with check (trip_id in (select public.get_my_trip_ids()));

drop policy if exists "checklist_categories_update" on public.checklist_categories;
create policy "checklist_categories_update" on public.checklist_categories
  for update using (trip_id in (select public.get_my_trip_ids()));

drop policy if exists "checklist_categories_delete" on public.checklist_categories;
create policy "checklist_categories_delete" on public.checklist_categories
  for delete using (trip_id in (select public.get_my_trip_ids()));

-- checklist_items: use get_my_trip_ids() via category's trip_id
drop policy if exists "checklist_items_select" on public.checklist_items;
create policy "checklist_items_select" on public.checklist_items
  for select using (
    category_id in (
      select c.id from public.checklist_categories c
      where c.trip_id in (select public.get_my_trip_ids())
    )
  );

drop policy if exists "checklist_items_insert" on public.checklist_items;
create policy "checklist_items_insert" on public.checklist_items
  for insert with check (
    category_id in (
      select c.id from public.checklist_categories c
      where c.trip_id in (select public.get_my_trip_ids())
    )
  );

drop policy if exists "checklist_items_update" on public.checklist_items;
create policy "checklist_items_update" on public.checklist_items
  for update using (
    category_id in (
      select c.id from public.checklist_categories c
      where c.trip_id in (select public.get_my_trip_ids())
    )
  );

drop policy if exists "checklist_items_delete" on public.checklist_items;
create policy "checklist_items_delete" on public.checklist_items
  for delete using (
    category_id in (
      select c.id from public.checklist_categories c
      where c.trip_id in (select public.get_my_trip_ids())
    )
  );

-- Grant execute to authenticated (function is used in policy context)
grant execute on function public.get_my_trip_ids() to authenticated;
