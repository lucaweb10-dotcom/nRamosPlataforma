-- ============================================================================
-- Fix RLS para comissões: permitir ADMINISTRATIVO visualizar
-- ============================================================================
-- 
-- PROBLEMA: 
-- O RLS atual permite apenas ADMIN e VENDEDOR (próprias comissões) ver comissões.
-- ADMINISTRATIVO precisa ver todas as comissões para gestão financeira.
--
-- SOLUÇÃO:
-- Atualizar policy de SELECT para incluir ADMINISTRATIVO.
-- ============================================================================

begin;

-- Remover policy antiga
drop policy if exists commissions_select_admin_or_owner on public.commissions;

-- Criar nova policy com ADMINISTRATIVO incluído
-- ADMIN e ADMINISTRATIVO: veem todas as comissões da empresa
-- VENDEDOR: vê apenas suas próprias comissões
create policy commissions_select_by_role
on public.commissions
for select
using (
  company_id = public.current_company_id()
  and deleted_at is null
  and (
    public.current_user_role() in ('ADMIN', 'ADMINISTRATIVO')
    or (public.current_user_role() = 'VENDEDOR' and seller_id = auth.uid())
  )
);

commit;
