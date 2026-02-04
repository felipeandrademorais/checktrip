-- Create trip with owner and copy template categories/items in one transaction (BR-10, BR-12)

create or replace function public.create_trip_from_template(
  p_name text,
  p_destination text default null,
  p_start_date date default null,
  p_end_date date default null,
  p_template_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trip_id uuid;
  v_owner_id uuid := auth.uid();
  v_cat record;
  v_item record;
  v_new_cat_id uuid;
begin
  if v_owner_id is null then
    raise exception 'not authenticated';
  end if;
  if p_name is null or trim(p_name) = '' then
    raise exception 'trip name is required';
  end if;
  if p_end_date is not null and p_start_date is not null and p_end_date < p_start_date then
    raise exception 'end_date must not be before start_date';
  end if;

  insert into public.trips (name, destination, start_date, end_date, owner_id)
  values (p_name, p_destination, p_start_date, p_end_date, v_owner_id)
  returning id into v_trip_id;

  insert into public.trip_participants (trip_id, user_id, role)
  values (v_trip_id, v_owner_id, 'OWNER');

  if p_template_id is not null then
    for v_cat in
      select id, name, "order" from public.template_categories
      where template_id = p_template_id
      order by "order", id
    loop
      insert into public.checklist_categories (trip_id, name, "order")
      values (v_trip_id, v_cat.name, v_cat."order")
      returning id into v_new_cat_id;

      for v_item in
        select name from public.template_items
        where template_category_id = v_cat.id
      loop
        insert into public.checklist_items (category_id, name, completed, created_by)
        values (v_new_cat_id, v_item.name, false, v_owner_id);
      end loop;
    end loop;
  end if;

  return v_trip_id;
end;
$$;

-- Allow authenticated users to call (RLS on tables still applies; function uses definer)
grant execute on function public.create_trip_from_template(text, text, date, date, uuid) to authenticated;
