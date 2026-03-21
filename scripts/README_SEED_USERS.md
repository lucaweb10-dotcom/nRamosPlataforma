# 📋 Como Adicionar Administrador e Gerente no Sistema

Este guia explica como criar usuários ADMINISTRADOR e GERENTE no sistema MoveFlow.

---

## 🚀 Método Recomendado: Usar a Interface do Sistema

### **Opção 1: Criar via Interface (Mais Fácil)**

1. **Faça login como ADMINISTRADOR** (se já tiver um)
2. Acesse **"Colaboradores"** no menu lateral
3. Clique em **"Convidar Colaborador"**
4. Preencha:
   - Nome: `Administrador Principal`
   - E-mail: `admin@moveflow.com`
   - Cargo: `ADMINISTRADOR`
5. Clique em **"Enviar Convite"**
6. O usuário receberá um e-mail com link para definir senha

**Vantagem:** Tudo é feito automaticamente (Auth + Profile + E-mail)

---

## 🔧 Método Manual: Via SQL + Supabase Dashboard

### **Opção 2: Script SQL + Dashboard**

Se você ainda não tem nenhum ADMINISTRADOR no sistema, siga estes passos:

#### **Passo 1: Execute o Script SQL**

1. Acesse o **Supabase Dashboard**
2. Vá para **SQL Editor**
3. Execute o script: `scripts/seed_admin_users_simple.sql`
4. **Anote os IDs gerados** (serão exibidos no resultado)

#### **Passo 2: Crie os Usuários no Auth**

1. No Supabase Dashboard, vá para **Authentication > Users**
2. Clique em **"Add User"**
3. Preencha:
   - **User ID**: Cole o ID gerado no Passo 1
   - **Email**: `admin@moveflow.com`
   - **Password**: Defina uma senha forte (ex: `Admin@123456`)
   - **Auto Confirm User**: ✅ Marque esta opção
4. Clique em **"Create User"**
5. Repita para o GERENTE

#### **Passo 3: Teste o Login**

1. Acesse a página de login do sistema
2. Use o e-mail e senha definidos
3. Você deve entrar como ADMINISTRADOR

---

## 📝 Dados Padrão dos Scripts

### **ADMIN**
- **E-mail**: `admin@moveflow.com` (defina ao criar no Auth)
- **Nome**: `Administrador Principal`
- **Cargo**: `ADMIN`
- **Senha sugerida**: `Admin@123456` (altere no primeiro login)

### **ADMINISTRATIVO** (equivalente a Gerente)
- **E-mail**: `gerente@moveflow.com` (defina ao criar no Auth)
- **Nome**: `Gerente Operacional`
- **Cargo**: `ADMINISTRATIVO`
- **Senha sugerida**: `Gerente@123456` (altere no primeiro login)

**Nota:** Os cargos no banco são `ADMIN`, `VENDEDOR` e `ADMINISTRATIVO` conforme definido no schema inicial.

---

## ⚠️ Importante

1. **Altere as senhas padrão** imediatamente após o primeiro login
2. **Guarde os IDs gerados** - você precisará deles para criar no Auth
3. **Marque "Auto Confirm User"** no Supabase para não precisar confirmar e-mail
4. **Use e-mails reais** se quiser receber notificações do sistema

---

## 🔍 Verificar se Funcionou

Execute esta query no SQL Editor:

```sql
SELECT 
  id,
  email,
  full_name,
  role,
  company_id,
  created_at
FROM public.profiles
WHERE role IN ('ADMINISTRADOR', 'GERENTE')
  AND deleted_at IS NULL
ORDER BY role DESC;
```

Você deve ver os 2 usuários criados.

---

## 🆘 Problemas Comuns

### **"E-mail já existe"**
- O usuário já foi criado anteriormente
- Verifique na tabela `profiles` ou `auth.users`

### **"Não consigo fazer login"**
- Verifique se criou o usuário no **Auth** (não apenas no profiles)
- Confirme que os IDs são iguais em ambas as tabelas
- Marque "Auto Confirm User" ao criar no Auth

### **"Acesso negado"**
- Verifique se o campo `role` está como `ADMINISTRADOR`
- Confirme que o `company_id` está preenchido

---

## 📞 Suporte

Se tiver problemas, verifique:
1. Logs do Supabase (Dashboard > Logs)
2. Console do navegador (F12)
3. Tabela `profiles` no SQL Editor
