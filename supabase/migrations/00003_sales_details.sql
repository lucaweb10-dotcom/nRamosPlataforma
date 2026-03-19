begin;

-- 1. Expandir tabela de vendas com detalhes operacionais
alter table public.sales 
  add column if not exists insurance_value numeric(14,2) default 0,
  add column if not exists client_phone text,
  add column if not exists origin_city text,
  add column if not exists origin_state text,
  add column if not exists destination_city text,
  add column if not exists destination_state text,
  add column if not exists move_date date,
  add column if not exists ag_sis text check (ag_sis in ('OK', 'NOK'));

-- 2. Limpar view antiga para evitar conflitos de nomenclatura/lógica
drop view if exists public.gamification_leaderboard;

-- 3. Função RPC para Ranking de Gamificação Dinâmico
-- Aceita: 'DAY', 'WEEK', 'MONTH', 'YEAR'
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
  -- Definir data de início com base no filtro
  case upper(p_timeframe)
    when 'DAY' then v_start_date := date_trunc('day', now());
    when 'WEEK' then v_start_date := date_trunc('week', now());
    when 'MONTH' then v_start_date := date_trunc('month', now());
    when 'YEAR' then v_start_date := date_trunc('year', now());
    else v_start_date := date_trunc('month', now()); -- Default para Mês
  end case;

  return query
  select
    s.company_id,
    s.seller_id as profile_id,
    coalesce(p.full_name, 'Sem nome') as seller_name,
    count(*)::int as total_sales,
    sum((1 + trunc((s.sale_value + coalesce(s.insurance_value, 0)) / 5000))::int)::int as total_points,
    p.avatar_url,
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
