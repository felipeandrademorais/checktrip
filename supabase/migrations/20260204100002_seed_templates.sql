-- Seed one template with categories and items (FR-07, FR-08)

insert into public.templates (id, name) values
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'General Travel')
on conflict (id) do nothing;

insert into public.template_categories (id, template_id, name, "order") values
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Documents', 0),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Clothing', 1),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Toiletries', 2),
  ('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Electronics', 3)
on conflict (id) do nothing;

-- Documents items (category id from above)
insert into public.template_items (template_category_id, name)
select id, unnest(array['Passport', 'ID / Driver license', 'Travel insurance', 'Boarding passes', 'Hotel confirmation'])
from public.template_categories where template_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' and name = 'Documents';

insert into public.template_items (template_category_id, name)
select id, unnest(array['Underwear', 'Socks', 'Shirts', 'Pants', 'Pajamas', 'Jacket'])
from public.template_categories where template_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' and name = 'Clothing';

insert into public.template_items (template_category_id, name)
select id, unnest(array['Toothbrush', 'Toothpaste', 'Deodorant', 'Shampoo', 'Medications'])
from public.template_categories where template_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' and name = 'Toiletries';

insert into public.template_items (template_category_id, name)
select id, unnest(array['Phone', 'Charger', 'Adapter', 'Headphones'])
from public.template_categories where template_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' and name = 'Electronics';
