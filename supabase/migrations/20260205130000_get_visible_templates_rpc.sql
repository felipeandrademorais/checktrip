-- RPC that returns all templates visible to the current user (or anon).
-- Bypasses RLS so global templates (owner_id is null) always appear.
-- Visible = global OR own OR shared with me.

create or replace function public.get_visible_templates()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_result jsonb;
begin
  with visible_templates as (
    select t.id, t.name, t.owner_id
    from public.templates t
    where t.owner_id is null
       or t.owner_id = v_uid
       or (v_uid is not null and t.id in (
             select template_id from public.template_shared_with where user_id = v_uid
           ))
    order by t.name
  ),
  cats as (
    select
      tc.template_id,
      jsonb_agg(
        jsonb_build_object(
          'id', tc.id,
          'name', tc.name,
          'order', tc."order",
          'template_items', coalesce(
            (select jsonb_agg(jsonb_build_object('id', ti.id, 'name', ti.name))
             from public.template_items ti where ti.template_category_id = tc.id),
            '[]'::jsonb
          )
        )
        order by tc."order"
      ) as categories
    from public.template_categories tc
    where tc.template_id in (select id from visible_templates)
    group by tc.template_id
  )
  select jsonb_agg(
    jsonb_build_object(
      'id', vt.id,
      'name', vt.name,
      'owner_id', vt.owner_id,
      'template_categories', coalesce(c.categories, '[]'::jsonb)
    )
    order by vt.name
  )
  into v_result
  from visible_templates vt
  left join cats c on c.template_id = vt.id;

  return coalesce(v_result, '[]'::jsonb);
end;
$$;

grant execute on function public.get_visible_templates() to anon;
grant execute on function public.get_visible_templates() to authenticated;
