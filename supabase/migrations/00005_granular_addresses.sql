begin;

-- Adicionar campos detalhados de endereço
alter table public.sales 
  add column if not exists origin_street text,
  add column if not exists origin_number text,
  add column if not exists origin_neighborhood text,
  add column if not exists origin_zip text,
  add column if not exists destination_street text,
  add column if not exists destination_number text,
  add column if not exists destination_neighborhood text,
  add column if not exists destination_zip text;

commit;
