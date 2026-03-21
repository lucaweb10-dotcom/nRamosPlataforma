-- ============================================================================
-- Adicionar coluna commission_percentage na tabela commissions
-- ============================================================================

begin;

-- Adicionar coluna de percentual de comissão
alter table public.commissions 
add column if not exists commission_percentage numeric(5,2) default 0 check (commission_percentage >= 0 and commission_percentage <= 100);

-- Atualizar registros existentes com percentual calculado baseado no valor da venda
update public.commissions c
set commission_percentage = case 
  when s.sale_value > 0 then (c.commission_value / s.sale_value * 100)
  else 0
end
from public.sales s
where c.sale_id = s.id
  and c.commission_percentage = 0;

commit;
