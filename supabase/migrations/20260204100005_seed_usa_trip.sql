-- Checklist de exemplo: Viagem para os EUA (Trip to the USA)

insert into public.templates (id, name) values
  ('c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Viagem para os EUA')
on conflict (id) do nothing;

insert into public.template_categories (id, template_id, name, "order") values
  ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Documentos', 0),
  ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Roupas', 1),
  ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Eletrônicos', 2),
  ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Dinheiro e cartões', 3),
  ('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a26', 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Saúde e higiene', 4)
on conflict (id) do nothing;

-- Documentos (passaporte, ESTA, seguros, etc.)
insert into public.template_items (template_category_id, name)
select id, unnest(array[
  'Passaporte válido',
  'ESTA / Visto EUA aprovado',
  'Seguro de viagem',
  'Passagens impressas ou no celular',
  'Reserva de hotel',
  'Carteira de motorista (se for dirigir)'
])
from public.template_categories
where template_id = 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22' and name = 'Documentos';

-- Roupas
insert into public.template_items (template_category_id, name)
select id, unnest(array[
  'Roupas íntimas',
  'Meias',
  'Camisetas / blusas',
  'Calças / shorts',
  'Pijama',
  'Casaco (clima varia nos EUA)',
  'Tênis confortáveis'
])
from public.template_categories
where template_id = 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22' and name = 'Roupas';

-- Eletrônicos (adaptador US)
insert into public.template_items (template_category_id, name)
select id, unnest(array[
  'Celular',
  'Carregador',
  'Adaptador de tomada EUA (110V)',
  'Fones de ouvido',
  'Câmera (opcional)',
  'Power bank'
])
from public.template_categories
where template_id = 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22' and name = 'Eletrônicos';

-- Dinheiro e cartões
insert into public.template_items (template_category_id, name)
select id, unnest(array[
  'Cartão de crédito/débito internacional',
  'Dólares em espécie',
  'Avisar banco sobre viagem'
])
from public.template_categories
where template_id = 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22' and name = 'Dinheiro e cartões';

-- Saúde e higiene
insert into public.template_items (template_category_id, name)
select id, unnest(array[
  'Medicamentos de uso contínuo',
  'Receitas médicas (se necessário)',
  'Escova e pasta de dentes',
  'Desodorante',
  'Protetor solar',
  'Kit de primeiros socorros'
])
from public.template_categories
where template_id = 'c1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22' and name = 'Saúde e higiene';
