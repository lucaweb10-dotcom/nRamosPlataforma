-- Migration: Auto-criar comissões ao criar venda
-- Criado em: 2026-03-24
-- Descrição: Cria automaticamente um registro na tabela commissions quando uma venda é criada.
--            Remove a comissão se a venda for cancelada (status = CANCELADO).

begin;

-- 1. Criar função para auto-criar/remover/atualizar comissão
create or replace function public.auto_create_commission()
returns trigger
language plpgsql
security definer
as $$
declare
  v_commission_rate numeric(5,2);
  v_commission_value numeric(14,2);
  v_sale_value numeric(14,2);
  v_commission_exists boolean;
begin
  -- CASO 1: Venda foi CANCELADA - remover comissão
  if new.status = 'CANCELADO' then
    delete from public.commissions 
    where sale_id = new.id;
    
    raise notice 'Comissão removida para venda cancelada: %', new.id;
    return new;
  end if;
  
  -- Verificar se comissão já existe
  select exists(
    select 1 from public.commissions 
    where sale_id = new.id 
    and deleted_at is null
  ) into v_commission_exists;
  
  -- Buscar taxa de comissão do vendedor
  select commission_rate into v_commission_rate
  from public.profiles
  where id = new.seller_id
  and deleted_at is null;
  
  -- Se não houver taxa de comissão, usar 0
  if v_commission_rate is null then
    v_commission_rate := 0;
  end if;
  
  -- Calcular valor da comissão (apenas sobre o valor da venda, sem seguro)
  v_sale_value := coalesce(new.sale_value, 0);
  v_commission_value := (v_sale_value * v_commission_rate) / 100;
  
  -- CASO 2: Comissão já existe - atualizar se vendedor mudou ou valor mudou
  if v_commission_exists then
    -- Atualizar comissão existente (vendedor ou valor podem ter mudado)
    update public.commissions
    set 
      seller_id = new.seller_id,
      commission_percentage = v_commission_rate,
      commission_value = v_commission_value,
      updated_at = now()
    where sale_id = new.id
    and deleted_at is null;
    
    raise notice 'Comissão atualizada para venda % - Novo vendedor: % - Valor: %', new.id, new.seller_id, v_commission_value;
  else
    -- CASO 3: Comissão não existe - criar nova
    insert into public.commissions (
      company_id,
      sale_id,
      seller_id,
      commission_percentage,
      commission_value
    ) values (
      new.company_id,
      new.id,
      new.seller_id,
      v_commission_rate,
      v_commission_value
    );
    
    raise notice 'Comissão criada automaticamente para venda % - Valor: %', new.id, v_commission_value;
  end if;
  
  return new;
end;
$$;

-- 2. Criar trigger para executar a função
drop trigger if exists trg_auto_create_commission on public.sales;
create trigger trg_auto_create_commission
after insert or update of status, seller_id, sale_value on public.sales
for each row
execute function public.auto_create_commission();

-- 3. Adicionar coluna commission_percentage na tabela commissions se não existir
do $$
begin
  if not exists (
    select 1 from information_schema.columns 
    where table_schema = 'public' 
    and table_name = 'commissions' 
    and column_name = 'commission_percentage'
  ) then
    alter table public.commissions 
    add column commission_percentage numeric(5,2) default 0 check (commission_percentage >= 0 and commission_percentage <= 100);
  end if;
end $$;

-- 4. Comentários
comment on function public.auto_create_commission() is 
'Cria automaticamente um registro de comissão quando uma venda é criada. Atualiza a comissão se o vendedor ou valor mudar. Remove a comissão se a venda for cancelada.';

comment on trigger trg_auto_create_commission on public.sales is 
'Trigger que cria/atualiza comissão ao criar/editar venda e remove se venda for cancelada';

commit;
