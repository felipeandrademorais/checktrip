-- Ensure seed/system templates stay global (owner_id = null) so they appear for everyone.
-- IDs from: 20260204100002_seed_templates.sql, 20260204100005_seed_usa_trip.sql
update public.templates
set owner_id = null
where id in (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', -- General Travel
  'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22'  -- Viagem para os EUA
);
