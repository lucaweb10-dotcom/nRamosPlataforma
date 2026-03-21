-- ============================================================================
-- Script SIMPLIFICADO para adicionar ADMINISTRADOR e GERENTE
-- ============================================================================
-- 
-- Este script cria apenas os perfis na tabela profiles.
-- Você precisará criar os usuários no Supabase Auth Dashboard manualmente.
--
-- COMO USAR:
-- 1. Execute este script no Supabase SQL Editor
-- 2. Anote os IDs gerados
-- 3. Vá para: Supabase Dashboard > Authentication > Users > Add User
-- 4. Use os IDs gerados e configure e-mail/senha
-- ============================================================================

-- CONFIGURAÇÕES (ALTERE AQUI)
-- Substitua 'SUA_EMPRESA_ID' pelo ID da sua empresa
-- Ou deixe NULL para usar a primeira empresa encontrada

WITH empresa AS (
  SELECT id FROM public.companies 
  WHERE deleted_at IS NULL 
  ORDER BY created_at ASC 
  LIMIT 1
),
admin_data AS (
  SELECT 
    gen_random_uuid() as id,
    'Administrador Principal' as full_name,
    'ADMIN'::public.user_role as role
),
gerente_data AS (
  SELECT 
    gen_random_uuid() as id,
    'Gerente Operacional' as full_name,
    'ADMINISTRATIVO'::public.user_role as role
)

-- Inserir ADMINISTRADOR
INSERT INTO public.profiles (id, full_name, role, company_id, created_at, updated_at)
SELECT 
  admin_data.id,
  admin_data.full_name,
  admin_data.role,
  empresa.id,
  NOW(),
  NOW()
FROM admin_data, empresa
RETURNING 
  id as "ID do Usuário (use este ID no Supabase Auth)",
  full_name as "Nome",
  role as "Cargo";

-- Inserir GERENTE
INSERT INTO public.profiles (id, full_name, role, company_id, created_at, updated_at)
SELECT 
  gerente_data.id,
  gerente_data.full_name,
  gerente_data.role,
  empresa.id,
  NOW(),
  NOW()
FROM gerente_data, empresa
RETURNING 
  id as "ID do Usuário (use este ID no Supabase Auth)",
  full_name as "Nome",
  role as "Cargo";

-- Listar usuários criados
SELECT 
  p.id as "ID",
  p.full_name as "Nome",
  p.role as "Cargo",
  p.created_at as "Criado em",
  c.name as "Empresa"
FROM public.profiles p
LEFT JOIN public.companies c ON c.id = p.company_id
WHERE p.role IN ('ADMIN', 'ADMINISTRATIVO')
  AND p.deleted_at IS NULL
ORDER BY p.role DESC;
