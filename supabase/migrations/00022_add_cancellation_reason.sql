-- Adicionar campo para armazenar motivo do cancelamento
ALTER TABLE sales ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;

-- Comentário explicativo
COMMENT ON COLUMN sales.cancellation_reason IS 'Motivo do cancelamento da venda (obrigatório quando status = CANCELADO)';
