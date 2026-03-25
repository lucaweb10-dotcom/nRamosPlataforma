begin;

-- Adicionar campo show_on_dashboard às tabelas de metas
-- Apenas uma meta pode ser exibida no dashboard por vez

-- 1. Adicionar campo à tabela sales_goals
alter table public.sales_goals
add column if not exists show_on_dashboard boolean not null default false;

-- 2. Adicionar campo à tabela company_goals
alter table public.company_goals
add column if not exists show_on_dashboard boolean not null default false;

-- 3. Criar índices para performance
create index if not exists idx_sales_goals_show_on_dashboard 
on public.sales_goals(company_id, show_on_dashboard);

create index if not exists idx_company_goals_show_on_dashboard 
on public.company_goals(company_id, show_on_dashboard);

-- 4. Função para garantir apenas uma meta no dashboard por empresa
create or replace function public.ensure_single_dashboard_goal()
returns trigger
language plpgsql
as $$
begin
  -- Se está marcando como show_on_dashboard = true
  if NEW.show_on_dashboard = true then
    -- Desmarcar todas as outras metas da mesma empresa na mesma tabela
    if TG_TABLE_NAME = 'sales_goals' then
      update public.sales_goals
      set show_on_dashboard = false
      where company_id = NEW.company_id
        and id != NEW.id
        and show_on_dashboard = true
        and deleted_at is null;
      
      -- Também desmarcar metas da company_goals
      update public.company_goals
      set show_on_dashboard = false
      where company_id = NEW.company_id
        and show_on_dashboard = true
        and deleted_at is null;
    elsif TG_TABLE_NAME = 'company_goals' then
      update public.company_goals
      set show_on_dashboard = false
      where company_id = NEW.company_id
        and id != NEW.id
        and show_on_dashboard = true
        and deleted_at is null;
      
      -- Também desmarcar metas da sales_goals
      update public.sales_goals
      set show_on_dashboard = false
      where company_id = NEW.company_id
        and show_on_dashboard = true
        and deleted_at is null;
    end if;
  end if;
  
  return NEW;
end;
$$;

-- 5. Criar triggers para ambas as tabelas
drop trigger if exists trg_sales_goals_dashboard on public.sales_goals;
create trigger trg_sales_goals_dashboard
before update on public.sales_goals
for each row
when (OLD.show_on_dashboard is distinct from NEW.show_on_dashboard)
execute function public.ensure_single_dashboard_goal();

drop trigger if exists trg_company_goals_dashboard on public.company_goals;
create trigger trg_company_goals_dashboard
before update on public.company_goals
for each row
when (OLD.show_on_dashboard is distinct from NEW.show_on_dashboard)
execute function public.ensure_single_dashboard_goal();

commit;
