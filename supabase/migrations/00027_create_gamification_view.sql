-- Migration: Create Gamification Leaderboard View
-- Descrição: VIEW para calcular pontuação de vendedores em tempo real
-- Lógica: 1 ponto base + 1 ponto a cada R$ 5.000 em vendas
-- Fórmula: Pontos = 1 + TRUNC(sale_value / 5000)
-- Período: Mês vigente (current month)
-- Estorno: Vendas CANCELADAS são automaticamente excluídas

-- Drop view if exists
DROP VIEW IF EXISTS gamification_leaderboard;

-- Create gamification leaderboard view
CREATE OR REPLACE VIEW gamification_leaderboard AS
SELECT 
  s.seller_id,
  s.company_id,
  p.full_name AS seller_name,
  p.avatar_url,
  COUNT(s.id) AS total_sales,
  SUM(s.sale_value) AS total_revenue,
  SUM(
    1 + FLOOR(COALESCE(s.sale_value, 0) / 5000)
  ) AS total_points,
  ARRAY_AGG(
    json_build_object(
      'sale_id', s.id,
      'sale_value', s.sale_value,
      'points', 1 + FLOOR(COALESCE(s.sale_value, 0) / 5000),
      'sale_date', COALESCE(s.sale_date, s.created_at),
      'status', s.status
    )
    ORDER BY COALESCE(s.sale_date, s.created_at) DESC
  ) AS sales_detail
FROM 
  sales s
INNER JOIN 
  profiles p ON s.seller_id = p.id
WHERE 
  -- Apenas vendas do mês vigente (timezone America/Sao_Paulo)
  DATE_TRUNC('month', COALESCE(s.sale_date, s.created_at) AT TIME ZONE 'America/Sao_Paulo') = 
  DATE_TRUNC('month', CURRENT_TIMESTAMP AT TIME ZONE 'America/Sao_Paulo')
  -- Excluir vendas canceladas (estorno automático)
  AND s.status != 'CANCELADO'
  -- Excluir vendas deletadas
  AND s.deleted_at IS NULL
  -- Vendas aprovadas e em operação contam pontos (ORCAMENTO não conta)
  AND s.status IN ('APROVADO', 'PENDENTE_OPERACAO', 'EM_OPERACAO', 'CONCLUIDO')
GROUP BY 
  s.seller_id, 
  s.company_id, 
  p.full_name, 
  p.avatar_url
ORDER BY 
  total_points DESC, 
  total_revenue DESC;

-- Add comment to view
COMMENT ON VIEW gamification_leaderboard IS 'Leaderboard de gamificação em tempo real - Pontos: 1 base + 1 a cada R$ 5.000 em vendas. Atualiza automaticamente com vendas e cancelamentos. RLS: Filtro por company_id deve ser aplicado na query. Timezone: America/Sao_Paulo.';

-- Grant permissions
GRANT SELECT ON gamification_leaderboard TO authenticated;
GRANT SELECT ON gamification_leaderboard TO anon;

-- Create index on sales table for better performance
CREATE INDEX IF NOT EXISTS idx_sales_gamification 
ON sales (seller_id, company_id, status, created_at, sale_date) 
WHERE deleted_at IS NULL AND status != 'CANCELADO';
