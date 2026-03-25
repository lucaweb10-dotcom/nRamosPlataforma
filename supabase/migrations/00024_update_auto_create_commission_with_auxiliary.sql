-- Migration: Atualizar função de auto-criar comissões para incluir vendedor auxiliar
-- Criado em: 2026-03-24
-- Descrição: Modifica a função auto_create_commission para criar comissões auxiliares quando houver vendedor auxiliar

begin;

-- 1. Atualizar função para criar comissões auxiliares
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
  v_main_commission_id uuid;
  v_auxiliary_commission_value numeric(14,2);
begin
  -- CASO 1: Venda foi CANCELADA - remover comissões (principal e auxiliar)
  if new.status = 'CANCELADO' then
    delete from public.commissions 
    where sale_id = new.id;
    
    raise notice 'Comissões removidas para venda cancelada: %', new.id;
    return new;
  end if;
  
  -- Verificar se comissão principal já existe
  select id, exists(
    select 1 from public.commissions 
    where sale_id = new.id 
    and deleted_at is null
    and (is_auxiliary is null or is_auxiliary = false)
  ) into v_main_commission_id, v_commission_exists
  from public.commissions
  where sale_id = new.id 
  and deleted_at is null
  and (is_auxiliary is null or is_auxiliary = false)
  limit 1;
  
  -- Buscar taxa de comissão do vendedor principal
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
  
  -- CASO 2: Comissão principal já existe - atualizar
  if v_commission_exists then
    update public.commissions
    set 
      seller_id = new.seller_id,
      commission_percentage = v_commission_rate,
      commission_value = v_commission_value,
      updated_at = now()
    where sale_id = new.id
    and deleted_at is null
    and (is_auxiliary is null or is_auxiliary = false)
    returning id into v_main_commission_id;
    
    raise notice 'Comissão principal atualizada para venda %', new.id;
  else
    -- CASO 3: Comissão principal não existe - criar nova
    insert into public.commissions (
      company_id,
      sale_id,
      seller_id,
      commission_percentage,
      commission_value,
      is_auxiliary
    ) values (
      new.company_id,
      new.id,
      new.seller_id,
      v_commission_rate,
      v_commission_value,
      false
    )
    returning id into v_main_commission_id;
    
    raise notice 'Comissão principal criada para venda %', new.id;
  end if;
  
  -- CASO 4: Processar vendedor auxiliar
  if new.auxiliary_seller_id is not null and new.auxiliary_commission_percentage is not null and new.auxiliary_commission_percentage > 0 then
    -- Calcular comissão auxiliar (porcentagem da comissão principal)
    v_auxiliary_commission_value := (v_commission_value * new.auxiliary_commission_percentage) / 100;
    
    -- Verificar se comissão auxiliar já existe
    if exists(
      select 1 from public.commissions 
      where sale_id = new.id 
      and is_auxiliary = true
      and deleted_at is null
    ) then
      -- Atualizar comissão auxiliar existente
      update public.commissions
      set 
        seller_id = new.auxiliary_seller_id,
        commission_percentage = new.auxiliary_commission_percentage,
        commission_value = v_auxiliary_commission_value,
        main_commission_id = v_main_commission_id,
        updated_at = now()
      where sale_id = new.id
      and is_auxiliary = true
      and deleted_at is null;
      
      raise notice 'Comissão auxiliar atualizada para venda %', new.id;
    else
      -- Criar nova comissão auxiliar
      insert into public.commissions (
        company_id,
        sale_id,
        seller_id,
        commission_percentage,
        commission_value,
        is_auxiliary,
        main_commission_id
      ) values (
        new.company_id,
        new.id,
        new.auxiliary_seller_id,
        new.auxiliary_commission_percentage,
        v_auxiliary_commission_value,
        true,
        v_main_commission_id
      );
      
      raise notice 'Comissão auxiliar criada para venda %', new.id;
    end if;
  else
    -- Remover comissão auxiliar se não houver mais vendedor auxiliar
    delete from public.commissions
    where sale_id = new.id
    and is_auxiliary = true
    and deleted_at is null;
    
    raise notice 'Comissão auxiliar removida para venda %', new.id;
  end if;
  
  return new;
end;
$$;

-- 2. Atualizar trigger para incluir campos auxiliares
drop trigger if exists trg_auto_create_commission on public.sales;
create trigger trg_auto_create_commission
after insert or update of status, seller_id, sale_value, auxiliary_seller_id, auxiliary_commission_percentage on public.sales
for each row
execute function public.auto_create_commission();

-- 3. Comentários
comment on function public.auto_create_commission() is 
'Cria automaticamente comissões (principal e auxiliar) quando uma venda é criada. Atualiza as comissões se vendedor, valor ou vendedor auxiliar mudarem. Remove as comissões se a venda for cancelada.';

comment on trigger trg_auto_create_commission on public.sales is 
'Trigger que cria/atualiza comissões (principal e auxiliar) ao criar/editar venda e remove se venda for cancelada';

commit;
