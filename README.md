# Plataforma NRamos (Gestão Pós-Comercial & Gamificação)

A Plataforma NRamos é um sistema SaaS B2B robusto, desenvolvido para revolucionar a gestão pós-venda, o controle operacional e a gamificação em empresas de transporte e logística. Atuando como uma extensão estratégica do CRM (CLINT), a plataforma automatiza a transição de negócios ganhos para Ordens de Mudança estruturadas.

## 🚀 Tecnologias Utilizadas

- **Frontend:** [Next.js](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/)
- **Backend/Banco de Dados:** [Supabase](https://supabase.com/) (PostgreSQL + Auth + Realtime)
- **Visualização de Dados:** [Recharts](https://recharts.org/)
- **Ícones:** [Lucide React](https://lucide.dev/)
- **Linguagem:** [TypeScript](https://www.typescriptlang.org/)

## 🎯 Objetivos Principais

- **Digitalização Total:** Substituição de controles manuais e planilhas por um fluxo digital centralizado.
- **Multi-tenancy:** Isolamento de dados absoluto entre empresas clientes utilizando Row Level Security (RLS).
- **Gamificação Comercial:** Engajamento do time de vendas através de um placar de pontuação em tempo real.
- **Rastreabilidade (Audit Log):** Garantia de transparência total em todas as operações logísticas através de logs de auditoria e "Diário de Bordo".

## 🛠️ Funcionalidades Core

- **Motor de Gamificação:** Cálculo automático de pontos baseado em vendas (`1 ponto + 1 ponto a cada R$ 5.000,00`).
- **Máquina de Estados Operacional:** Ciclo de vida controlado para vendas, desde o fechamento até a conclusão logística.
- **Gestão de Perfis (RBAC):** Acessos diferenciados para Admins, Vendedores e Administrativo.
- **Design System Dark-First:** Interface otimizada para dashboards profissionais, seguindo a filosofia de "90% neutra e 10% de destaque".

## 💻 Como Iniciar

### Pré-requisitos
- Node.js e npm/pnpm instalados.

### Instalação
1. Clone o repositório.
2. Instale as dependências:
   ```bash
   npm install
   # ou
   pnpm install
   ```

### Configuração
1. Renomeie o arquivo `.env.example` para `.env.local`.
2. Configure suas chaves do Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=seu_url_do_supabase
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima
   ```

### Execução
```bash
npm run dev
```

---
Desenvolvido com foco em alta performance e escalabilidade para o setor logístico.