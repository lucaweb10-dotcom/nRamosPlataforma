-- Migration: Adicionar status APROVADO e sistema de transição automática
-- Data: 2026-03-22
-- Descrição: Adiciona status APROVADO entre ORCAMENTO e PENDENTE_OPERACAO
--            e cria função para mover vendas aprovadas para EM_OPERACAO automaticamente

-- 1. Adicionar novo status APROVADO ao enum
ALTER TYPE sale_status ADD VALUE IF NOT EXISTS 'APROVADO' AFTER 'ORCAMENTO';

-- 2. Criar função para transição automática de vendas aprovadas
CREATE OR REPLACE FUNCTION auto_transition_approved_sales()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Atualizar vendas aprovadas para EM_OPERACAO quando a data da operação chegar
  UPDATE sales
  SET 
    status = 'EM_OPERACAO',
    updated_at = NOW()
  WHERE 
    status = 'APROVADO'
    AND move_date IS NOT NULL
    AND move_date <= CURRENT_DATE
    AND deleted_at IS NULL;
END;
$$;

-- 3. Criar extensão pg_cron se não existir (para agendamento automático)
-- Nota: Esta extensão precisa ser habilitada pelo administrador do Supabase
-- CREATE EXTENSION IF NOT EXISTS pg_cron;

-- 4. Agendar execução diária da função (descomente após habilitar pg_cron)
-- SELECT cron.schedule(
--   'auto-transition-approved-sales',
--   '0 0 * * *', -- Executar todo dia à meia-noite
--   $$SELECT auto_transition_approved_sales();$$
-- );

-- 5. Comentário na função
COMMENT ON FUNCTION auto_transition_approved_sales() IS 
'Transiciona automaticamente vendas com status APROVADO para EM_OPERACAO quando a data da operação (move_date) chega';

-- 6. Atualizar vendas existentes com status PENDENTE_OPERACAO para APROVADO (opcional)
-- UPDATE sales
-- SET status = 'APROVADO'
-- WHERE status = 'PENDENTE_OPERACAO' AND deleted_at IS NULL;
