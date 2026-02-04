-- TripCheck schema (DOCUMENTATION.md §8)
-- Run in Supabase SQL Editor or via Supabase CLI

-- trips
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  destination text,
  start_date date,
  end_date date,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint trips_dates_check check (
    end_date is null or start_date is null or end_date >= start_date
  )
);

create index if not exists idx_trips_owner_id on public.trips(owner_id);

-- trip_participants
create table if not exists public.trip_participants (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('OWNER', 'MEMBER')),
  added_at timestamptz not null default now(),
  unique(trip_id, user_id)
);

create index if not exists idx_trip_participants_user_id on public.trip_participants(user_id);
create index if not exists idx_trip_participants_trip_id on public.trip_participants(trip_id);

-- checklist_categories
create table if not exists public.checklist_categories (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  name text not null,
  "order" int not null default 0
);

create index if not exists idx_checklist_categories_trip_id on public.checklist_categories(trip_id);

-- checklist_items
create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.checklist_categories(id) on delete cascade,
  name text not null,
  completed boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_checklist_items_category_id on public.checklist_items(category_id);

-- templates (read-only for app)
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  name text not null
);

-- template_categories
create table if not exists public.template_categories (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.templates(id) on delete cascade,
  name text not null,
  "order" int not null default 0
);

create index if not exists idx_template_categories_template_id on public.template_categories(template_id);

-- template_items
create table if not exists public.template_items (
  id uuid primary key default gen_random_uuid(),
  template_category_id uuid not null references public.template_categories(id) on delete cascade,
  name text not null
);

create index if not exists idx_template_items_template_category_id on public.template_items(template_category_id);

-- Enable RLS on all tables
alter table public.trips enable row level security;
alter table public.trip_participants enable row level security;
alter table public.checklist_categories enable row level security;
alter table public.checklist_items enable row level security;
alter table public.templates enable row level security;
alter table public.template_categories enable row level security;
alter table public.template_items enable row level security;

-- trips: user can select/update/delete if participant; insert if owner_id = auth.uid()
create policy "trips_select" on public.trips
  for select using (
    id in (select trip_id from public.trip_participants where user_id = auth.uid())
  );

create policy "trips_insert" on public.trips
  for insert with check (owner_id = auth.uid());

create policy "trips_update" on public.trips
  for update using (
    id in (select trip_id from public.trip_participants where user_id = auth.uid())
  );

create policy "trips_delete" on public.trips
  for delete using (
    id in (select trip_id from public.trip_participants where user_id = auth.uid() and role = 'OWNER')
  );

-- trip_participants: select if participant; insert/delete only for trip owner
create policy "trip_participants_select" on public.trip_participants
  for select using (
    trip_id in (select trip_id from public.trip_participants where user_id = auth.uid())
  );

create policy "trip_participants_insert" on public.trip_participants
  for insert with check (
    exists (select 1 from public.trips t where t.id = trip_participants.trip_id and t.owner_id = auth.uid())
  );

create policy "trip_participants_delete" on public.trip_participants
  for delete using (
    exists (
      select 1 from public.trip_participants p
      where p.trip_id = trip_participants.trip_id and p.user_id = auth.uid() and p.role = 'OWNER'
    )
  );

-- checklist_categories: participant can select/insert/update/delete (via trip)
create policy "checklist_categories_select" on public.checklist_categories
  for select using (
    trip_id in (select trip_id from public.trip_participants where user_id = auth.uid())
  );

create policy "checklist_categories_insert" on public.checklist_categories
  for insert with check (
    trip_id in (select trip_id from public.trip_participants where user_id = auth.uid())
  );

create policy "checklist_categories_update" on public.checklist_categories
  for update using (
    trip_id in (select trip_id from public.trip_participants where user_id = auth.uid())
  );

create policy "checklist_categories_delete" on public.checklist_categories
  for delete using (
    trip_id in (select trip_id from public.trip_participants where user_id = auth.uid())
  );

-- checklist_items: participant can select/insert/update/delete (via category -> trip)
create policy "checklist_items_select" on public.checklist_items
  for select using (
    category_id in (
      select c.id from public.checklist_categories c
      join public.trip_participants p on p.trip_id = c.trip_id
      where p.user_id = auth.uid()
    )
  );

create policy "checklist_items_insert" on public.checklist_items
  for insert with check (
    category_id in (
      select c.id from public.checklist_categories c
      join public.trip_participants p on p.trip_id = c.trip_id
      where p.user_id = auth.uid()
    )
  );

create policy "checklist_items_update" on public.checklist_items
  for update using (
    category_id in (
      select c.id from public.checklist_categories c
      join public.trip_participants p on p.trip_id = c.trip_id
      where p.user_id = auth.uid()
    )
  );

create policy "checklist_items_delete" on public.checklist_items
  for delete using (
    category_id in (
      select c.id from public.checklist_categories c
      join public.trip_participants p on p.trip_id = c.trip_id
      where p.user_id = auth.uid()
    )
  );

-- templates: authenticated read-only
create policy "templates_select" on public.templates
  for select to authenticated using (true);

-- template_categories
create policy "template_categories_select" on public.template_categories
  for select to authenticated using (true);

-- template_items
create policy "template_items_select" on public.template_items
  for select to authenticated using (true);
