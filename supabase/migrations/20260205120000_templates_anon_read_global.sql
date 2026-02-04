-- Allow anonymous/unauthorized reads of global templates (owner_id is null)
-- so "modelos prontos" always appear even if the request runs before session is attached.

create policy "templates_select_anon_global" on public.templates
  for select to anon using (owner_id is null);

-- Anon can read categories of global templates only
create policy "template_categories_select_anon_global" on public.template_categories
  for select to anon using (
    template_id in (select id from public.templates where owner_id is null)
  );

-- Anon can read items of global templates only
create policy "template_items_select_anon_global" on public.template_items
  for select to anon using (
    template_category_id in (
      select tc.id from public.template_categories tc
      join public.templates t on t.id = tc.template_id
      where t.owner_id is null
    )
  );
