begin;

-- 1. Criar ENUM para tipo de mudança
do $$
begin
  if not exists (select 1 from pg_type where typname = 'move_type') then
    create type public.move_type as enum (
      'RESIDENCIAL',
      'COMERCIAL',
      'INTERESTADUAL'
    );
  end if;
end$$;

-- 2. Adicionar novos campos à tabela sales
alter table public.sales
  add column if not exists move_type public.move_type,
  add column if not exists estimated_cost numeric(14,2) default 0 check (estimated_cost >= 0),
  add column if not exists profit numeric(14,2) generated always as (
    (sale_value + coalesce(insurance_value, 0)) - coalesce(estimated_cost, 0)
  ) stored;

-- 3. Criar índice para facilitar queries por tipo de mudança
create index if not exists idx_sales_move_type on public.sales(move_type);

-- 4. Adicionar comentários para documentação
comment on column public.sales.move_type is 'Tipo de mudança: Residencial, Comercial ou Interestadual';
comment on column public.sales.estimated_cost is 'Custo estimado da operação';
comment on column public.sales.profit is 'Lucro calculado automaticamente (valor_venda + seguro - custo)';

commit;
