begin;

-- 1. Tabela de equipes operacionais
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 2. Tabela de caminhões/veículos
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

-- 3. Tabela de detalhes operacionais da venda
create table if not exists public.sale_operations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id),
  sale_id uuid not null unique references public.sales(id),
  team_id uuid references public.teams(id),
  vehicle_id uuid references public.vehicles(id),
  scheduled_date date,
  execution_date date,
  
  -- Checklist
  packing_done boolean default false,
  disassembly_done boolean default false,
  delivery_done boolean default false,
  
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 4. Índices
create index if not exists idx_teams_company_id on public.teams(company_id);
create index if not exists idx_vehicles_company_id on public.vehicles(company_id);
create index if not exists idx_vehicles_status on public.vehicles(status);
create index if not exists idx_sale_operations_company_id on public.sale_operations(company_id);
create index if not exists idx_sale_operations_sale_id on public.sale_operations(sale_id);
create index if not exists idx_sale_operations_team_id on public.sale_operations(team_id);
create index if not exists idx_sale_operations_vehicle_id on public.sale_operations(vehicle_id);
create index if not exists idx_sale_operations_scheduled_date on public.sale_operations(scheduled_date);

-- 5. Triggers updated_at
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

-- 6. RLS - teams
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

-- 7. RLS - vehicles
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

-- 8. RLS - sale_operations
alter table public.sale_operations enable row level security;
alter table public.sale_operations force row level security;

-- Todos podem ver operações de vendas que têm permissão para ver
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

-- Apenas ADMIN e ADMINISTRATIVO podem criar/editar operações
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
