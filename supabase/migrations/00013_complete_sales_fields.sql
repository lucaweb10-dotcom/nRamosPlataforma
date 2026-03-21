begin;

-- Adicionar campos detalhados para vendas baseado na planilha atual

-- 1. Adicionar campos de cliente
alter table public.sales add column if not exists client_name text;
alter table public.sales add column if not exists client_email text;
alter table public.sales add column if not exists client_cpf_cnpj text;
alter table public.sales add column if not exists client_address text;

-- 2. Adicionar campos de origem detalhados
alter table public.sales add column if not exists origin_address text;
alter table public.sales add column if not exists origin_complement text;
alter table public.sales add column if not exists origin_neighborhood text;
alter table public.sales add column if not exists origin_zipcode text;

-- 3. Adicionar campos de destino detalhados
alter table public.sales add column if not exists destination_address text;
alter table public.sales add column if not exists destination_complement text;
alter table public.sales add column if not exists destination_neighborhood text;
alter table public.sales add column if not exists destination_zipcode text;

-- 4. Adicionar campos de valores e custos
alter table public.sales add column if not exists freight_value numeric(14,2);
alter table public.sales add column if not exists additional_services_value numeric(14,2);
alter table public.sales add column if not exists discount_value numeric(14,2);
alter table public.sales add column if not exists final_value numeric(14,2);

-- 5. Adicionar campos operacionais
alter table public.sales add column if not exists volume_m3 numeric(8,2);
alter table public.sales add column if not exists weight_kg numeric(10,2);
alter table public.sales add column if not exists items_quantity integer;
alter table public.sales add column if not exists has_elevator_origin boolean default false;
alter table public.sales add column if not exists has_elevator_destination boolean default false;
alter table public.sales add column if not exists floor_origin integer;
alter table public.sales add column if not exists floor_destination integer;

-- 6. Adicionar campos de pagamento
alter table public.sales add column if not exists payment_method text;
alter table public.sales add column if not exists payment_status text check (payment_status in ('PENDENTE', 'PARCIAL', 'PAGO', 'ATRASADO'));
alter table public.sales add column if not exists payment_date date;
alter table public.sales add column if not exists installments integer default 1;

-- 7. Adicionar campos de observações
alter table public.sales add column if not exists special_items text;
alter table public.sales add column if not exists observations text;
alter table public.sales add column if not exists internal_notes text;

-- 8. Adicionar campos de datas
alter table public.sales add column if not exists estimated_delivery_date date;
alter table public.sales add column if not exists actual_delivery_date date;

-- 9. Adicionar campos de comissão (se não existirem)
alter table public.sales add column if not exists commission_percentage numeric(5,2);
alter table public.sales add column if not exists commission_value numeric(14,2);

-- 10. Criar índices para melhor performance
create index if not exists idx_sales_client_name on public.sales(client_name);
create index if not exists idx_sales_client_cpf_cnpj on public.sales(client_cpf_cnpj);
create index if not exists idx_sales_move_date on public.sales(move_date);
create index if not exists idx_sales_payment_status on public.sales(payment_status);
create index if not exists idx_sales_final_value on public.sales(final_value);

-- 11. Criar função para calcular valor final automaticamente
create or replace function public.calculate_final_value()
returns trigger
language plpgsql
as $$
begin
  new.final_value := coalesce(new.sale_value, 0) 
                   + coalesce(new.insurance_value, 0)
                   + coalesce(new.freight_value, 0)
                   + coalesce(new.additional_services_value, 0)
                   - coalesce(new.discount_value, 0);
  return new;
end;
$$;

-- 12. Criar trigger para calcular valor final
drop trigger if exists trg_sales_calculate_final_value on public.sales;
create trigger trg_sales_calculate_final_value
before insert or update on public.sales
for each row execute function public.calculate_final_value();

-- 13. Criar função para calcular comissão automaticamente
create or replace function public.calculate_commission()
returns trigger
language plpgsql
as $$
begin
  if new.commission_percentage is not null and new.final_value is not null then
    new.commission_value := (new.final_value * new.commission_percentage) / 100;
  end if;
  return new;
end;
$$;

-- 14. Criar trigger para calcular comissão
drop trigger if exists trg_sales_calculate_commission on public.sales;
create trigger trg_sales_calculate_commission
before insert or update on public.sales
for each row execute function public.calculate_commission();

commit;
