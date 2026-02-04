-- User-owned templates and sharing
-- templates: add owner_id (null = system template)
alter table public.templates
  add column if not exists owner_id uuid references auth.users(id) on delete cascade;

-- template_shared_with: users with whom the template is shared
create table if not exists public.template_shared_with (
  template_id uuid not null references public.templates(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (template_id, user_id)
);

create index if not exists idx_template_shared_with_user_id on public.template_shared_with(user_id);

alter table public.template_shared_with enable row level security;

-- RLS: templates
drop policy if exists "templates_select" on public.templates;

create policy "templates_select" on public.templates
  for select to authenticated using (
    owner_id is null
    or owner_id = auth.uid()
    or id in (
      select template_id from public.template_shared_with where user_id = auth.uid()
    )
  );

create policy "templates_insert" on public.templates
  for insert to authenticated with check (owner_id = auth.uid());

create policy "templates_update" on public.templates
  for update to authenticated using (owner_id = auth.uid());

create policy "templates_delete" on public.templates
  for delete to authenticated using (owner_id = auth.uid());

-- RLS: template_shared_with
create policy "template_shared_with_select" on public.template_shared_with
  for select to authenticated using (
    user_id = auth.uid()
    or exists (
      select 1 from public.templates t
      where t.id = template_shared_with.template_id and t.owner_id = auth.uid()
    )
  );

create policy "template_shared_with_insert" on public.template_shared_with
  for insert to authenticated with check (
    exists (
      select 1 from public.templates t
      where t.id = template_shared_with.template_id and t.owner_id = auth.uid()
    )
  );

create policy "template_shared_with_delete" on public.template_shared_with
  for delete to authenticated using (
    exists (
      select 1 from public.templates t
      where t.id = template_shared_with.template_id and t.owner_id = auth.uid()
    )
  );

-- RLS: template_categories (select = same as templates; insert/update/delete = owner only)
drop policy if exists "template_categories_select" on public.template_categories;

create policy "template_categories_select" on public.template_categories
  for select to authenticated using (
    template_id in (
      select id from public.templates where owner_id is null
        or owner_id = auth.uid()
        or id in (select template_id from public.template_shared_with where user_id = auth.uid())
    )
  );

create policy "template_categories_insert" on public.template_categories
  for insert to authenticated with check (
    template_id in (select id from public.templates where owner_id = auth.uid())
  );

create policy "template_categories_update" on public.template_categories
  for update to authenticated using (
    template_id in (select id from public.templates where owner_id = auth.uid())
  );

create policy "template_categories_delete" on public.template_categories
  for delete to authenticated using (
    template_id in (select id from public.templates where owner_id = auth.uid())
  );

-- RLS: template_items (select via template; insert/update/delete = owner only via template_categories -> template)
drop policy if exists "template_items_select" on public.template_items;

create policy "template_items_select" on public.template_items
  for select to authenticated using (
    template_category_id in (
      select tc.id from public.template_categories tc
      join public.templates t on t.id = tc.template_id
      where t.owner_id is null
        or t.owner_id = auth.uid()
        or t.id in (select template_id from public.template_shared_with where user_id = auth.uid())
    )
  );

create policy "template_items_insert" on public.template_items
  for insert to authenticated with check (
    template_category_id in (
      select tc.id from public.template_categories tc
      join public.templates t on t.id = tc.template_id
      where t.owner_id = auth.uid()
    )
  );

create policy "template_items_update" on public.template_items
  for update to authenticated using (
    template_category_id in (
      select tc.id from public.template_categories tc
      join public.templates t on t.id = tc.template_id
      where t.owner_id = auth.uid()
    )
  );

create policy "template_items_delete" on public.template_items
  for delete to authenticated using (
    template_category_id in (
      select tc.id from public.template_categories tc
      join public.templates t on t.id = tc.template_id
      where t.owner_id = auth.uid()
    )
  );

-- RPC: create empty user template
create or replace function public.create_template(p_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;
  if p_name is null or trim(p_name) = '' then
    raise exception 'template name is required';
  end if;
  insert into public.templates (name, owner_id)
  values (trim(p_name), v_uid)
  returning id into v_id;
  return v_id;
end;
$$;

grant execute on function public.create_template(text) to authenticated;

-- RPC: save trip as template (owner or participant can save their own copy)
create or replace function public.save_trip_as_template(p_trip_id uuid, p_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_template_id uuid;
  v_cat record;
  v_item record;
  v_new_cat_id uuid;
begin
  if v_uid is null then
    raise exception 'not authenticated';
  end if;
  if p_name is null or trim(p_name) = '' then
    raise exception 'template name is required';
  end if;
  if not exists (
    select 1 from public.trip_participants
    where trip_id = p_trip_id and user_id = v_uid
  ) then
    raise exception 'trip not found or access denied';
  end if;

  insert into public.templates (name, owner_id)
  values (trim(p_name), v_uid)
  returning id into v_template_id;

  for v_cat in
    select id, name, "order" from public.checklist_categories
    where trip_id = p_trip_id
    order by "order", id
  loop
    insert into public.template_categories (template_id, name, "order")
    values (v_template_id, v_cat.name, v_cat."order")
    returning id into v_new_cat_id;

    for v_item in
      select name from public.checklist_items
      where category_id = v_cat.id
    loop
      insert into public.template_items (template_category_id, name)
      values (v_new_cat_id, v_item.name);
    end loop;
  end loop;

  return v_template_id;
end;
$$;

grant execute on function public.save_trip_as_template(uuid, text) to authenticated;

-- RPC: share template by email
create or replace function public.share_template_by_email(p_template_id uuid, p_email text)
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

  select owner_id into v_owner_id from public.templates where id = p_template_id;
  if v_owner_id is null then
    raise exception 'template not found';
  end if;
  if v_owner_id != auth.uid() then
    raise exception 'only the template owner can share';
  end if;

  select id into v_invited_id from public.profiles where lower(trim(email)) = lower(trim(p_email));
  if v_invited_id is null then
    raise exception 'User not found with that email';
  end if;
  if v_invited_id = auth.uid() then
    raise exception 'Cannot share with yourself';
  end if;

  insert into public.template_shared_with (template_id, user_id)
  values (p_template_id, v_invited_id)
  on conflict (template_id, user_id) do nothing;
end;
$$;

grant execute on function public.share_template_by_email(uuid, text) to authenticated;
