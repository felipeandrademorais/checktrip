-- Return trips for current user with progress (total and completed items)

create or replace function public.get_my_trips()
returns table (
  id uuid,
  name text,
  destination text,
  start_date date,
  end_date date,
  owner_id uuid,
  created_at timestamptz,
  role text,
  total_items bigint,
  completed_items bigint
)
language sql
security definer
set search_path = public
stable
as $$
  select
    t.id,
    t.name,
    t.destination,
    t.start_date,
    t.end_date,
    t.owner_id,
    t.created_at,
    p.role,
    (select count(*) from public.checklist_items ci
     join public.checklist_categories c on c.id = ci.category_id
     where c.trip_id = t.id) as total_items,
    (select count(*) from public.checklist_items ci
     join public.checklist_categories c on c.id = ci.category_id
     where c.trip_id = t.id and ci.completed) as completed_items
  from public.trips t
  join public.trip_participants p on p.trip_id = t.id
  where p.user_id = auth.uid()
  order by t.created_at desc;
$$;

grant execute on function public.get_my_trips() to authenticated;
