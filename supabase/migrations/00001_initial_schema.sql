begin;

create extension if not exists pgcrypto;

-- Roles da plataforma NRamos.
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('ADMIN', 'VENDEDOR', 'ADMINISTRATIVO');
  end if;
end$$;

-- Estados operacionais da venda.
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

-- Core multi-tenant: empresa raiz.
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Perfil de usuario ligado ao auth nativo com papel de acesso.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id),
  full_name text,
  role public.user_role not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Entidade principal operacional de vendas.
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

-- Segregacao de dados sensiveis financeiros, em tabela paralela.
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

-- Diario de bordo operacional append-only.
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

-- Helper para recuperar company_id do usuario autenticado.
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

-- Helper para recuperar role do usuario autenticado.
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

-- RLS em todas as tabelas de negocio.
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

-- companies: somente usuarios da mesma empresa conseguem enxergar.
create policy companies_select_same_company
on public.companies
for select
using (id = public.current_company_id() and deleted_at is null);

-- companies update: apenas ADMIN da propria empresa.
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

-- profiles select: isolamento estrito por company_id.
create policy profiles_select_same_company
on public.profiles
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
);

-- profiles insert: usuario pode criar apenas o proprio perfil na propria empresa.
create policy profiles_insert_self
on public.profiles
for insert
with check (
  id = auth.uid()
  and company_id = public.current_company_id()
);

-- profiles update: proprio usuario ou ADMIN da empresa.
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

-- sales select: ADMIN e ADMINISTRATIVO veem todas da empresa;
-- VENDEDOR enxerga apenas as proprias vendas.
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

-- sales insert: ADMIN cria para qualquer vendedor da empresa;
-- VENDEDOR cria apenas para si.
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

-- sales update: somente ADMIN e ADMINISTRATIVO da mesma empresa.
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

-- commissions select: ADMIN ve todas; VENDEDOR so a propria.
-- ADMINISTRATIVO nao acessa dados financeiros sensiveis.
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

-- commissions insert/update: somente ADMIN da mesma empresa.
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

-- sale_notes select: segue isolamento por empresa;
-- vendedor ve notas das proprias vendas, operacional/admin ve todas da empresa.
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

-- sale_notes insert: ADMIN e ADMINISTRATIVO registram diario de bordo.
create policy sale_notes_insert_operational_roles
on public.sale_notes
for insert
with check (
  company_id = public.current_company_id()
  and public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
);

-- Sem policy de update/delete para manter o padrao append-only na aplicacao.

-- Motor de gamificacao do mes vigente.
-- Pontos = 1 + trunc(sale_value / 5000).
-- Exclui vendas CANCELADO e soft-deleted.
create or replace view public.gamification_leaderboard
with (security_invoker = true)
as
select
  s.company_id,
  s.seller_id as profile_id,
  coalesce(p.full_name, 'Sem nome') as seller_name,
  count(*)::int as total_sales,
  sum((1 + trunc(s.sale_value / 5000))::int)::int as total_points
from public.sales s
join public.profiles p
  on p.id = s.seller_id
 and p.company_id = s.company_id
where s.deleted_at is null
  and p.deleted_at is null
  and s.status <> 'CANCELADO'
  and date_trunc('month', s.created_at) = date_trunc('month', now())
group by s.company_id, s.seller_id, p.full_name;

commit;
