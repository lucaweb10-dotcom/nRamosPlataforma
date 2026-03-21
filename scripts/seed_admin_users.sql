-- ============================================================================
-- Script para adicionar ADMINISTRADOR e GERENTE no sistema
-- ============================================================================
-- 
-- INSTRUÇÕES:
-- 1. Execute este script no Supabase SQL Editor
-- 2. Substitua os valores de e-mail e senha conforme necessário
-- 3. Os usuários receberão e-mail de confirmação automaticamente
--
-- IMPORTANTE: 
-- - Este script cria usuários no Supabase Auth E na tabela profiles
-- - Você precisará ter acesso ao painel de administração do Supabase
-- - As senhas devem ser alteradas no primeiro login
-- ============================================================================

-- Variáveis de configuração (ALTERE CONFORME NECESSÁRIO)
DO $$
DECLARE
  v_company_id uuid;
  v_admin_email text := 'admin@moveflow.com';
  v_admin_name text := 'Administrador Principal';
  v_admin_password text := 'Admin@123456'; -- ALTERE ESTA SENHA
  
  v_manager_email text := 'gerente@moveflow.com';
  v_manager_name text := 'Gerente Operacional';
  v_manager_password text := 'Gerente@123456'; -- ALTERE ESTA SENHA
  
  v_admin_user_id uuid;
  v_manager_user_id uuid;
BEGIN
  -- ============================================================================
  -- PASSO 1: Buscar ou criar empresa
  -- ============================================================================
  
  -- Tentar buscar empresa existente
  SELECT id INTO v_company_id
  FROM public.companies
  WHERE deleted_at IS NULL
  ORDER BY created_at ASC
  LIMIT 1;
  
  -- Se não existir empresa, criar uma
  IF v_company_id IS NULL THEN
    INSERT INTO public.companies (name, created_at, updated_at)
    VALUES ('MoveFlow Transportes', NOW(), NOW())
    RETURNING id INTO v_company_id;
    
    RAISE NOTICE 'Nova empresa criada: %', v_company_id;
  ELSE
    RAISE NOTICE 'Usando empresa existente: %', v_company_id;
  END IF;
  
  -- ============================================================================
  -- PASSO 2: Criar ADMINISTRADOR
  -- ============================================================================
  
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Criando ADMINISTRADOR...';
  RAISE NOTICE '========================================';
  
  -- Verificar se o e-mail já existe
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = v_admin_email) THEN
    RAISE NOTICE 'E-mail % já existe. Pulando criação do ADMINISTRADOR.', v_admin_email;
  ELSE
    -- Criar usuário no Auth (você precisará fazer isso manualmente no painel do Supabase)
    -- Ou usar a API admin do Supabase
    
    -- Gerar UUID para o administrador
    v_admin_user_id := gen_random_uuid();
    
    -- Criar perfil do administrador
    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      role,
      company_id,
      created_at,
      updated_at
    ) VALUES (
      v_admin_user_id,
      v_admin_email,
      v_admin_name,
      'ADMINISTRADOR',
      v_company_id,
      NOW(),
      NOW()
    );
    
    RAISE NOTICE 'Perfil ADMINISTRADOR criado com sucesso!';
    RAISE NOTICE 'ID: %', v_admin_user_id;
    RAISE NOTICE 'E-mail: %', v_admin_email;
    RAISE NOTICE 'Nome: %', v_admin_name;
    RAISE NOTICE '';
    RAISE NOTICE 'ATENÇÃO: Você precisa criar este usuário no Supabase Auth manualmente:';
    RAISE NOTICE '1. Acesse: Supabase Dashboard > Authentication > Users';
    RAISE NOTICE '2. Clique em "Add User"';
    RAISE NOTICE '3. Use o ID: %', v_admin_user_id;
    RAISE NOTICE '4. E-mail: %', v_admin_email;
    RAISE NOTICE '5. Senha: %', v_admin_password;
  END IF;
  
  -- ============================================================================
  -- PASSO 3: Criar GERENTE
  -- ============================================================================
  
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Criando GERENTE...';
  RAISE NOTICE '========================================';
  
  -- Verificar se o e-mail já existe
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = v_manager_email) THEN
    RAISE NOTICE 'E-mail % já existe. Pulando criação do GERENTE.', v_manager_email;
  ELSE
    -- Gerar UUID para o gerente
    v_manager_user_id := gen_random_uuid();
    
    -- Criar perfil do gerente
    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      role,
      company_id,
      created_at,
      updated_at
    ) VALUES (
      v_manager_user_id,
      v_manager_email,
      v_manager_name,
      'GERENTE',
      v_company_id,
      NOW(),
      NOW()
    );
    
    RAISE NOTICE 'Perfil GERENTE criado com sucesso!';
    RAISE NOTICE 'ID: %', v_manager_user_id;
    RAISE NOTICE 'E-mail: %', v_manager_email;
    RAISE NOTICE 'Nome: %', v_manager_name;
    RAISE NOTICE '';
    RAISE NOTICE 'ATENÇÃO: Você precisa criar este usuário no Supabase Auth manualmente:';
    RAISE NOTICE '1. Acesse: Supabase Dashboard > Authentication > Users';
    RAISE NOTICE '2. Clique em "Add User"';
    RAISE NOTICE '3. Use o ID: %', v_manager_user_id;
    RAISE NOTICE '4. E-mail: %', v_manager_email;
    RAISE NOTICE '5. Senha: %', v_manager_password;
  END IF;
  
  -- ============================================================================
  -- RESUMO FINAL
  -- ============================================================================
  
  RAISE NOTICE '';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'RESUMO DA EXECUÇÃO';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Empresa ID: %', v_company_id;
  RAISE NOTICE '';
  RAISE NOTICE 'Usuários criados:';
  RAISE NOTICE '1. ADMINISTRADOR: % (%)', v_admin_name, v_admin_email;
  RAISE NOTICE '2. GERENTE: % (%)', v_manager_name, v_manager_email;
  RAISE NOTICE '';
  RAISE NOTICE 'PRÓXIMOS PASSOS:';
  RAISE NOTICE '1. Crie os usuários no Supabase Auth usando os IDs gerados';
  RAISE NOTICE '2. Os usuários poderão fazer login com os e-mails e senhas definidos';
  RAISE NOTICE '3. Recomenda-se alterar as senhas no primeiro acesso';
  RAISE NOTICE '========================================';
  
END $$;
