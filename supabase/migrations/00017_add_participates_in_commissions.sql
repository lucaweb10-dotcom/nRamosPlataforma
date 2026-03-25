-- Migration: Adicionar campo para participação em comissões para todos os cargos
-- Data: 2026-03-22
-- Descrição: Permite que qualquer colaborador (não apenas vendedores) participe de comissões

-- Adicionar coluna participates_in_commissions
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS participates_in_commissions BOOLEAN DEFAULT false;

-- Atualizar vendedores existentes para participar automaticamente
UPDATE profiles
SET participates_in_commissions = true
WHERE role = 'VENDEDOR' AND deleted_at IS NULL;

-- Comentário na coluna
COMMENT ON COLUMN profiles.participates_in_commissions IS 'Indica se o colaborador participa do sistema de comissões';

-- Atualizar constraint para permitir commission_rate em qualquer cargo que participe
-- (A constraint atual já permite NULL, então não precisa alterar)

-- Criar índice para melhorar performance de queries
CREATE INDEX IF NOT EXISTS idx_profiles_participates_commissions 
ON profiles(participates_in_commissions) 
WHERE deleted_at IS NULL;
