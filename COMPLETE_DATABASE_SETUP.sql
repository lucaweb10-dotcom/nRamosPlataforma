-- ========================================
-- SETUP COMPLETO DO BANCO DE DADOS
-- Plataforma NRamos - Todas as Migrations
-- Execute este script COMPLETO no Supabase SQL Editor
-- ========================================

-- MIGRATION 00001: Schema Inicial
-- ========================================
begin;

create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('ADMIN', 'VENDEDOR', 'ADMINISTRATIVO');
  end if;
end$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'sale_status') then
    create type public.sale_status as enum (
      'PENDENTE_OPERACAO',
      'EM_OPERACAO',
      'CONCLUIDO',
      'CANCELADO'
    );
  end if;
end$$;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id),
  full_name text,
  role public.user_role not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  seller_id uuid not null references public.profiles(id),
  created_by uuid not null references public.profiles(id),
  updated_by uuid references public.profiles(id),
  title text not null,
  sale_value numeric(14,2) not null check (sale_value >= 0),
  status public.sale_status not null default 'PENDENTE_OPERACAO',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  sale_id uuid not null unique references public.sales(id),
  seller_id uuid not null references public.profiles(id),
  commission_value numeric(14,2) not null check (commission_value >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.sale_notes (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  sale_id uuid not null references public.sales(id),
  author_id uuid not null references public.profiles(id),
  note text not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_profiles_company_id on public.profiles(company_id);
create index if not exists idx_sales_company_id on public.sales(company_id);
create index if not exists idx_sales_seller_id on public.sales(seller_id);
create index if not exists idx_sales_status on public.sales(status);
create index if not exists idx_commissions_company_id on public.commissions(company_id);
create index if not exists idx_commissions_seller_id on public.commissions(seller_id);
create index if not exists idx_sale_notes_company_id on public.sale_notes(company_id);
create index if not exists idx_sale_notes_sale_id on public.sale_notes(sale_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_companies_updated_at on public.companies;
create trigger trg_companies_updated_at
before update on public.companies
for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_sales_updated_at on public.sales;
create trigger trg_sales_updated_at
before update on public.sales
for each row execute function public.set_updated_at();

drop trigger if exists trg_commissions_updated_at on public.commissions;
create trigger trg_commissions_updated_at
before update on public.commissions
for each row execute function public.set_updated_at();

create or replace function public.current_company_id()
returns uuid
language sql
stable
as $$
  select p.company_id
  from public.profiles p
  where p.id = auth.uid()
    and p.deleted_at is null
  limit 1
$$;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid()
    and p.deleted_at is null
  limit 1
$$;

alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.sales enable row level security;
alter table public.commissions enable row level security;
alter table public.sale_notes enable row level security;

alter table public.companies force row level security;
alter table public.profiles force row level security;
alter table public.sales force row level security;
alter table public.commissions force row level security;
alter table public.sale_notes force row level security;

create policy companies_select_same_company
on public.companies
for select
using (id = public.current_company_id() and deleted_at is null);

create policy companies_update_admin_only
on public.companies
for update
using (
  id = public.current_company_id()
  and public.current_user_role() = 'ADMIN'
  and deleted_at is null
)
with check (
  id = public.current_company_id()
  and public.current_user_role() = 'ADMIN'
);

create policy profiles_select_same_company
on public.profiles
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
);

create policy profiles_insert_self
on public.profiles
for insert
with check (
  id = auth.uid()
  and company_id = public.current_company_id()
);

create policy profiles_update_self_or_admin
on public.profiles
for update
using (
  (
    id = auth.uid()
    and company_id = public.current_company_id()
    and deleted_at is null
  )
  or (
    company_id = public.current_company_id()
    and public.current_user_role() = 'ADMIN'
    and deleted_at is null
  )
)
with check (
  company_id = public.current_company_id()
  and (
    id = auth.uid()
    or public.current_user_role() = 'ADMIN'
  )
);

create policy sales_select_by_role
on public.sales
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and (
    public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
    or (public.current_user_role() = 'VENDEDOR' and seller_id = auth.uid())
  )
);

create policy sales_insert_by_role
on public.sales
for insert
with check (
  company_id = public.current_company_id()
  and (
    public.current_user_role() = 'ADMIN'
    or (
      public.current_user_role() = 'VENDEDOR'
      and seller_id = auth.uid()
      and created_by = auth.uid()
    )
  )
);

create policy sales_update_operational_roles
on public.sales
for update
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
)
with check (
  company_id = public.current_company_id()
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
);

create policy commissions_select_admin_or_owner
on public.commissions
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and (
    public.current_user_role() = 'ADMIN'
    or (public.current_user_role() = 'VENDEDOR' and seller_id = auth.uid())
  )
);

create policy commissions_insert_admin_only
on public.commissions
for insert
with check (
  company_id = public.current_company_id()
  and public.current_user_role() = 'ADMIN'
);

create policy commissions_update_admin_only
on public.commissions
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

create policy sale_notes_select_by_role
on public.sale_notes
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and exists (
    select 1
    from public.sales s
    where s.id = sale_notes.sale_id
      and s.company_id = sale_notes.company_id
      and s.deleted_at is null
      and (
        public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
        or (public.current_user_role() = 'VENDEDOR' and s.seller_id = auth.uid())
      )
  )
);

create policy sale_notes_insert_operational_roles
on public.sale_notes
for insert
with check (
  company_id = public.current_company_id()
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
);

commit;

-- MIGRATION 00002: Auth Bootstrap
-- ========================================
begin;

create or replace function public.bootstrap_company_for_user(
  p_user_id uuid,
  p_company_name text,
  p_full_name text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company_id uuid;
begin
  if p_user_id is null then
    raise exception 'p_user_id is required';
  end if;

  if p_company_name is null or btrim(p_company_name) = '' then
    raise exception 'p_company_name is required';
  end if;

  if exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'profile already exists for this user';
  end if;

  insert into public.companies (name)
  values (btrim(p_company_name))
  returning id into v_company_id;

  insert into public.profiles (id, company_id, full_name, role)
  values (
    p_user_id,
    v_company_id,
    nullif(btrim(p_full_name), ''),
    'ADMIN'
  );

  return v_company_id;
end;
$$;

revoke all on function public.bootstrap_company_for_user(uuid, text, text) from public;
grant execute on function public.bootstrap_company_for_user(uuid, text, text) to service_role;

commit;

-- MIGRATION 00003: Sales Details
-- ========================================
begin;

alter table public.sales 
  add column if not exists insurance_value numeric(14,2) default 0,
  add column if not exists client_phone text,
  add column if not exists origin_city text,
  add column if not exists origin_state text,
  add column if not exists destination_city text,
  add column if not exists destination_state text,
  add column if not exists move_date date,
  add column if not exists ag_sis text check (ag_sis in ('OK', 'NOK'));

commit;

-- MIGRATION 00004: Logistics Details
-- ========================================
begin;

alter table public.sales 
  add column if not exists origin_address text,
  add column if not exists destination_address text,
  add column if not exists distance_km numeric(10,2);

commit;

-- MIGRATION 00005: Granular Addresses
-- ========================================
begin;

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

-- MIGRATION 00006: Profile Avatar
-- ========================================
begin;

alter table public.profiles 
  add column if not exists avatar_url text;

commit;

-- MIGRATION 00008: Fix RPC + Gamification
-- ========================================
begin;

drop function if exists public.get_gamification_ranking(text);

create or replace function public.get_gamification_ranking(p_timeframe text)
returns table (
  company_id uuid,
  profile_id uuid,
  seller_name text,
  total_sales int,
  total_points int,
  avatar_url text,
  revenue numeric
) 
language plpgsql
security invoker
as $$
declare
  v_start_date timestamptz;
begin
  case upper(p_timeframe)
    when 'DAY' then v_start_date := date_trunc('day', now());
    when 'WEEK' then v_start_date := date_trunc('week', now());
    when 'MONTH' then v_start_date := date_trunc('month', now());
    when 'YEAR' then v_start_date := date_trunc('year', now());
    else v_start_date := date_trunc('month', now());
  end case;

  return query
  select
    s.company_id,
    s.seller_id as profile_id,
    coalesce(p.full_name, 'Sem nome')::text as seller_name,
    count(*)::int as total_sales,
    sum((1 + trunc((s.sale_value + coalesce(s.insurance_value, 0)) / 5000))::int)::int as total_points,
    p.avatar_url::text,
    sum(s.sale_value + coalesce(s.insurance_value, 0))::numeric as revenue
  from public.sales s
  join public.profiles p
    on p.id = s.seller_id
   and p.company_id = s.company_id
  where s.deleted_at is null
    and p.deleted_at is null
    and s.status <> 'CANCELADO'
    and s.created_at >= v_start_date
  group by s.company_id, s.seller_id, p.full_name, p.avatar_url
  order by total_points desc;
end;
$$;

commit;

-- MIGRATION 00009: Move Type + Financials (NOVAS FUNCIONALIDADES)
-- ========================================
begin;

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

alter table public.sales
  add column if not exists move_type public.move_type,
  add column if not exists estimated_cost numeric(14,2) default 0 check (estimated_cost >= 0),
  add column if not exists profit numeric(14,2) generated always as (
    (sale_value + coalesce(insurance_value, 0)) - coalesce(estimated_cost, 0)
  ) stored;

create index if not exists idx_sales_move_type on public.sales(move_type);

comment on column public.sales.move_type is 'Tipo de mudança: Residencial, Comercial ou Interestadual';
comment on column public.sales.estimated_cost is 'Custo estimado da operação';
comment on column public.sales.profit is 'Lucro calculado automaticamente (valor_venda + seguro - custo)';

commit;

-- MIGRATION 00010: Status Orçamento (NOVAS FUNCIONALIDADES)
-- ========================================
begin;

alter type public.sale_status add value if not exists 'ORCAMENTO';

comment on type public.sale_status is 'Estados da venda: ORCAMENTO → PENDENTE_OPERACAO → EM_OPERACAO → CONCLUIDO ou CANCELADO';

commit;

-- MIGRATION 00011: Sistema de Metas (NOVAS FUNCIONALIDADES)
-- ========================================
begin;

create table if not exists public.sales_goals (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  seller_id uuid not null references public.profiles(id),
  month date not null,
  goal_amount numeric(14,2) not null check (goal_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique(company_id, seller_id, month)
);

create table if not exists public.company_goals (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  month date not null,
  goal_amount numeric(14,2) not null check (goal_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique(company_id, month)
);

create index if not exists idx_sales_goals_company_id on public.sales_goals(company_id);
create index if not exists idx_sales_goals_seller_id on public.sales_goals(seller_id);
create index if not exists idx_sales_goals_month on public.sales_goals(month);
create index if not exists idx_company_goals_company_id on public.company_goals(company_id);
create index if not exists idx_company_goals_month on public.company_goals(month);

drop trigger if exists trg_sales_goals_updated_at on public.sales_goals;
create trigger trg_sales_goals_updated_at
before update on public.sales_goals
for each row execute function public.set_updated_at();

drop trigger if exists trg_company_goals_updated_at on public.company_goals;
create trigger trg_company_goals_updated_at
before update on public.company_goals
for each row execute function public.set_updated_at();

alter table public.sales_goals enable row level security;
alter table public.sales_goals force row level security;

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

alter table public.company_goals enable row level security;
alter table public.company_goals force row level security;

create policy company_goals_select_same_company
on public.company_goals
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
);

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

-- MIGRATION 00012: Módulo Operacional (NOVAS FUNCIONALIDADES)
-- ========================================
begin;

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  plate text not null,
  model text,
  capacity_m3 numeric(8,2),
  status text check (status in ('DISPONIVEL', 'EM_USO', 'MANUTENCAO')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique(company_id, plate)
);

create table if not exists public.sale_operations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  sale_id uuid not null unique references public.sales(id),
  team_id uuid references public.teams(id),
  vehicle_id uuid references public.vehicles(id),
  scheduled_date date,
  execution_date date,
  packing_done boolean default false,
  disassembly_done boolean default false,
  delivery_done boolean default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists idx_teams_company_id on public.teams(company_id);
create index if not exists idx_vehicles_company_id on public.vehicles(company_id);
create index if not exists idx_vehicles_status on public.vehicles(status);
create index if not exists idx_sale_operations_company_id on public.sale_operations(company_id);
create index if not exists idx_sale_operations_sale_id on public.sale_operations(sale_id);
create index if not exists idx_sale_operations_team_id on public.sale_operations(team_id);
create index if not exists idx_sale_operations_vehicle_id on public.sale_operations(vehicle_id);
create index if not exists idx_sale_operations_scheduled_date on public.sale_operations(scheduled_date);

drop trigger if exists trg_teams_updated_at on public.teams;
create trigger trg_teams_updated_at
before update on public.teams
for each row execute function public.set_updated_at();

drop trigger if exists trg_vehicles_updated_at on public.vehicles;
create trigger trg_vehicles_updated_at
before update on public.vehicles
for each row execute function public.set_updated_at();

drop trigger if exists trg_sale_operations_updated_at on public.sale_operations;
create trigger trg_sale_operations_updated_at
before update on public.sale_operations
for each row execute function public.set_updated_at();

alter table public.teams enable row level security;
alter table public.teams force row level security;

create policy teams_select_same_company
on public.teams
for select
using (company_id = public.current_company_id() and deleted_at is null);

create policy teams_insert_admin_only
on public.teams
for insert
with check (
  company_id = public.current_company_id()
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
);

create policy teams_update_admin_only
on public.teams
for update
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
)
with check (
  company_id = public.current_company_id()
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
);

alter table public.vehicles enable row level security;
alter table public.vehicles force row level security;

create policy vehicles_select_same_company
on public.vehicles
for select
using (company_id = public.current_company_id() and deleted_at is null);

create policy vehicles_insert_admin_only
on public.vehicles
for insert
with check (
  company_id = public.current_company_id()
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
);

create policy vehicles_update_admin_only
on public.vehicles
for update
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
)
with check (
  company_id = public.current_company_id()
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
);

alter table public.sale_operations enable row level security;
alter table public.sale_operations force row level security;

create policy sale_operations_select_by_sale_access
on public.sale_operations
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and exists (
    select 1 from public.sales s
    where s.id = sale_operations.sale_id
      and s.company_id = sale_operations.company_id
      and s.deleted_at is null
      and (
        public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
        or (public.current_user_role() = 'VENDEDOR' and s.seller_id = auth.uid())
      )
  )
);

create policy sale_operations_insert_operational_roles
on public.sale_operations
for insert
with check (
  company_id = public.current_company_id()
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
);

create policy sale_operations_update_operational_roles
on public.sale_operations
for update
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
)
with check (
  company_id = public.current_company_id()
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
);

commit;

-- ========================================
-- SETUP COMPLETO! ✅
-- ========================================
