-- Migration: Adicionar campo include_insurance às tabelas de metas
-- Criado em: 2026-03-24
-- Descrição: Permite configurar se o valor do seguro deve ser somado ao valor da venda no cálculo de metas

begin;

-- Adicionar campo include_insurance na tabela sales_goals
ALTER TABLE sales_goals ADD COLUMN IF NOT EXISTS include_insurance BOOLEAN DEFAULT false;

-- Adicionar campo include_insurance na tabela company_goals
ALTER TABLE company_goals ADD COLUMN IF NOT EXISTS include_insurance BOOLEAN DEFAULT false;

-- Comentários explicativos
COMMENT ON COLUMN sales_goals.include_insurance IS 'Define se o valor do seguro deve ser incluído no cálculo da meta (true = venda + seguro, false = apenas venda)';
COMMENT ON COLUMN company_goals.include_insurance IS 'Define se o valor do seguro deve ser incluído no cálculo da meta (true = venda + seguro, false = apenas venda)';

commit;
