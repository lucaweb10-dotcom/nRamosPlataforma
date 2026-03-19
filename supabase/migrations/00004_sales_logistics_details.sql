begin;

-- Adicionar campos para endereço completo e distância
alter table public.sales 
  add column if not exists origin_address text,
  add column if not exists destination_address text,
  add column if not exists distance_km numeric(10,2);

commit;
