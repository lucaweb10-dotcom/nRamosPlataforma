-- Adicionar campos para vendedor auxiliar e divisão de comissão
ALTER TABLE sales ADD COLUMN IF NOT EXISTS auxiliary_seller_id UUID REFERENCES profiles(id);
ALTER TABLE sales ADD COLUMN IF NOT EXISTS auxiliary_commission_percentage DECIMAL(5,2);

-- Comentários explicativos
COMMENT ON COLUMN sales.auxiliary_seller_id IS 'ID do vendedor auxiliar que ajudou na venda (opcional)';
COMMENT ON COLUMN sales.auxiliary_commission_percentage IS 'Porcentagem da comissão do vendedor principal que será dividida com o vendedor auxiliar';

-- Adicionar campos na tabela de comissões para rastrear comissões auxiliares
ALTER TABLE commissions ADD COLUMN IF NOT EXISTS is_auxiliary BOOLEAN DEFAULT FALSE;
ALTER TABLE commissions ADD COLUMN IF NOT EXISTS main_commission_id UUID REFERENCES commissions(id);

COMMENT ON COLUMN commissions.is_auxiliary IS 'Indica se esta é uma comissão auxiliar (dividida de outra comissão)';
COMMENT ON COLUMN commissions.main_commission_id IS 'ID da comissão principal da qual esta comissão auxiliar foi derivada';
