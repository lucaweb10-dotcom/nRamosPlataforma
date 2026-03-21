-- ============================================================================
-- Adicionar taxa de comissão padrão para cada colaborador
-- ============================================================================
-- 
-- OBJETIVO:
-- Permitir que cada vendedor tenha uma taxa de comissão personalizada.
-- Quando uma venda for criada, a comissão será calculada automaticamente
-- baseada na taxa do vendedor.
--
-- FUNCIONALIDADE:
-- - ADMIN define a taxa ao cadastrar/editar colaborador
-- - Taxa é usada para calcular comissões automaticamente
-- - Facilita gestão financeira
-- ============================================================================

begin;

-- Adicionar coluna de taxa de comissão na tabela profiles
-- Valor em percentual (0-100), padrão 0%
alter table public.profiles 
add column if not exists commission_rate numeric(5,2) default 0 
check (commission_rate >= 0 and commission_rate <= 100);

-- Comentário explicativo
comment on column public.profiles.commission_rate is 
'Taxa de comissão padrão do vendedor em percentual (0-100). Usada para calcular comissões automaticamente.';

-- Atualizar vendedores existentes com taxa padrão de 5%
update public.profiles
set commission_rate = 5.00
where role = 'VENDEDOR'
  and commission_rate = 0;

commit;
