# 🚀 Como Criar ADMIN e ADMINISTRATIVO - Método Correto

O banco de dados tem uma constraint de foreign key: o ID do perfil **DEVE existir primeiro** na tabela `auth.users`.

Por isso, você precisa criar os usuários **primeiro no Auth**, depois criar os perfis.

---

## ✅ MÉTODO CORRETO (Passo a Passo)

### **Passo 1: Criar Usuários no Supabase Auth**

1. Acesse: **Supabase Dashboard > Authentication > Users**
2. Clique em **"Add User"** (ou "Invite User")

#### **Criar ADMIN:**
- **Email**: `admin@moveflow.com`
- **Password**: `Admin@123456`
- **Auto Confirm User**: ✅ **MARQUE ESTA OPÇÃO**
- Clique em **"Create User"**
- **ANOTE O ID GERADO** (você verá na lista de usuários)

#### **Criar ADMINISTRATIVO:**
- **Email**: `gerente@moveflow.com`
- **Password**: `Gerente@123456`
- **Auto Confirm User**: ✅ **MARQUE**
- Clique em **"Create User"**
- **ANOTE O ID GERADO**

---

### **Passo 2: Criar Perfis no Banco de Dados**

Agora que os usuários existem no Auth, execute este SQL no **Supabase SQL Editor**:

```sql
-- IMPORTANTE: Substitua os IDs pelos IDs reais gerados no Passo 1

WITH empresa AS (
  SELECT id FROM public.companies 
  WHERE deleted_at IS NULL 
  ORDER BY created_at ASC 
  LIMIT 1
)

-- Criar perfil ADMIN
INSERT INTO public.profiles (id, full_name, role, company_id, created_at, updated_at)
SELECT 
  'COLE_AQUI_O_ID_DO_ADMIN'::uuid,  -- ⚠️ SUBSTITUA PELO ID REAL
  'Administrador Principal',
  'ADMIN'::public.user_role,
  empresa.id,
  NOW(),
  NOW()
FROM empresa
RETURNING 
  id as "ID",
  full_name as "Nome",
  role as "Cargo";

-- Criar perfil ADMINISTRATIVO
INSERT INTO public.profiles (id, full_name, role, company_id, created_at, updated_at)
SELECT 
  'COLE_AQUI_O_ID_DO_GERENTE'::uuid,  -- ⚠️ SUBSTITUA PELO ID REAL
  'Gerente Operacional',
  'ADMINISTRATIVO'::public.user_role,
  empresa.id,
  NOW(),
  NOW()
FROM empresa
RETURNING 
  id as "ID",
  full_name as "Nome",
  role as "Cargo";
```

**Exemplo com IDs reais:**
```sql
'a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid  -- ID do admin
'b2c3d4e5-f6a7-8901-bcde-f12345678901'::uuid  -- ID do gerente
```

---

### **Passo 3: Verificar**

Execute para confirmar:

```sql
SELECT 
  p.id,
  p.full_name,
  p.role,
  c.name as empresa,
  au.email
FROM public.profiles p
LEFT JOIN public.companies c ON c.id = p.company_id
LEFT JOIN auth.users au ON au.id = p.id
WHERE p.role IN ('ADMIN', 'ADMINISTRATIVO')
  AND p.deleted_at IS NULL;
```

Deve retornar 2 usuários com e-mails preenchidos.

---

### **Passo 4: Fazer Login**

1. Acesse a página de login
2. Use:
   - **E-mail**: `admin@moveflow.com`
   - **Senha**: `Admin@123456`
3. ✅ Você está logado como ADMIN!

---

## 🎯 Resumo da Ordem Correta

1. ✅ **Criar no Auth** (gera o ID)
2. ✅ **Criar no Profiles** (usa o ID do Auth)
3. ✅ **Fazer Login**

**NÃO funciona ao contrário** porque o banco tem constraint de foreign key.

---

## 💡 Alternativa: Usar a Interface do Sistema

Se você já tiver **pelo menos 1 ADMIN** no sistema:

1. Faça login como ADMIN
2. Vá em **"Colaboradores"** no menu
3. Clique em **"Convidar Colaborador"**
4. Preencha os dados
5. ✅ Tudo é criado automaticamente (Auth + Profile + E-mail)

---

## ⚠️ Importante

- Os IDs devem ser **exatamente iguais** em `auth.users` e `profiles`
- Sempre marque **"Auto Confirm User"** no Auth
- Os cargos são: `ADMIN`, `VENDEDOR`, `ADMINISTRATIVO`
- Altere as senhas no primeiro login
