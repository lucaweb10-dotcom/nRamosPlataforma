begin;

-- RESET DA RPC PARA ESTADO ESTÁVEL (CORRIGINDO ERRO 500)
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
