begin;

-- 1. Tabela de metas por vendedor
create table if not exists public.sales_goals (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  seller_id uuid not null references public.profiles(id),
  month date not null, -- Primeiro dia do mês (ex: 2026-03-01)
  goal_amount numeric(14,2) not null check (goal_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  
  -- Garantir uma meta por vendedor por mês
  unique(company_id, seller_id, month)
);

-- 2. Tabela de meta geral da empresa
create table if not exists public.company_goals (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  month date not null, -- Primeiro dia do mês
  goal_amount numeric(14,2) not null check (goal_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  
  -- Garantir uma meta por empresa por mês
  unique(company_id, month)
);

-- 3. Índices para performance
create index if not exists idx_sales_goals_company_id on public.sales_goals(company_id);
create index if not exists idx_sales_goals_seller_id on public.sales_goals(seller_id);
create index if not exists idx_sales_goals_month on public.sales_goals(month);
create index if not exists idx_company_goals_company_id on public.company_goals(company_id);
create index if not exists idx_company_goals_month on public.company_goals(month);

-- 4. Triggers para updated_at
drop trigger if exists trg_sales_goals_updated_at on public.sales_goals;
create trigger trg_sales_goals_updated_at
before update on public.sales_goals
for each row execute function public.set_updated_at();

drop trigger if exists trg_company_goals_updated_at on public.company_goals;
create trigger trg_company_goals_updated_at
before update on public.company_goals
for each row execute function public.set_updated_at();

-- 5. RLS - sales_goals
alter table public.sales_goals enable row level security;
alter table public.sales_goals force row level security;

-- ADMIN e ADMINISTRATIVO veem todas as metas da empresa
-- VENDEDOR vê apenas sua própria meta
create policy sales_goals_select_by_role
on public.sales_goals
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and (
    public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
    or (public.current_user_role() = 'VENDEDOR' and seller_id = auth.uid())
  )
);

-- Apenas ADMIN pode criar/editar metas
create policy sales_goals_insert_admin_only
on public.sales_goals
for insert
with check (
  company_id = public.current_company_id()
  and public.current_user_role() = 'ADMIN'
);

create policy sales_goals_update_admin_only
on public.sales_goals
for update
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and public.current_user_role() = 'ADMIN'
)
with check (
  company_id = public.current_company_id()
  and public.current_user_role() = 'ADMIN'
);

-- 6. RLS - company_goals
alter table public.company_goals enable row level security;
alter table public.company_goals force row level security;

-- Todos da empresa podem ver a meta geral
create policy company_goals_select_same_company
on public.company_goals
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
);

-- Apenas ADMIN pode criar/editar
create policy company_goals_insert_admin_only
on public.company_goals
for insert
with check (
  company_id = public.current_company_id()
  and public.current_user_role() = 'ADMIN'
);

create policy company_goals_update_admin_only
on public.company_goals
for update
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and public.current_user_role() = 'ADMIN'
)
with check (
  company_id = public.current_company_id()
  and public.current_user_role() = 'ADMIN'
);

-- 7. Função RPC para obter performance vs meta
create or replace function public.get_goals_performance(p_month date)
returns table (
  seller_id uuid,
  seller_name text,
  goal_amount numeric,
  achieved_amount numeric,
  achievement_percentage numeric,
  total_sales int
)
language plpgsql
security invoker
as $$
begin
  return query
  select
    sg.seller_id,
    coalesce(p.full_name, 'Sem nome') as seller_name,
    sg.goal_amount,
    coalesce(sum(s.sale_value + coalesce(s.insurance_value, 0)), 0) as achieved_amount,
    case 
      when sg.goal_amount > 0 then 
        round((coalesce(sum(s.sale_value + coalesce(s.insurance_value, 0)), 0) / sg.goal_amount * 100), 2)
      else 0
    end as achievement_percentage,
    count(s.id)::int as total_sales
  from public.sales_goals sg
  join public.profiles p on p.id = sg.seller_id and p.company_id = sg.company_id
  left join public.sales s on s.seller_id = sg.seller_id 
    and s.company_id = sg.company_id
    and s.deleted_at is null
    and s.status in ('PENDENTE_OPERACAO', 'EM_OPERACAO', 'CONCLUIDO')
    and date_trunc('month', s.created_at) = date_trunc('month', p_month)
  where sg.deleted_at is null
    and p.deleted_at is null
    and sg.month = date_trunc('month', p_month)
  group by sg.seller_id, p.full_name, sg.goal_amount
  order by achievement_percentage desc;
end;
$$;

commit;
