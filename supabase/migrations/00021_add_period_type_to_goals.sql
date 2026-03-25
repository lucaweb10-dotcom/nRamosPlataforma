begin;

-- Adicionar coluna period_type às tabelas de metas
alter table public.sales_goals 
add column if not exists period_type text default 'monthly' check (period_type in ('monthly', 'quarterly', 'semiannual', 'annual', 'custom'));

alter table public.company_goals 
add column if not exists period_type text default 'monthly' check (period_type in ('monthly', 'quarterly', 'semiannual', 'annual', 'custom'));

-- Adicionar colunas de data de fim para períodos personalizados
alter table public.sales_goals 
add column if not exists end_date date;

alter table public.company_goals 
add column if not exists end_date date;

commit;
