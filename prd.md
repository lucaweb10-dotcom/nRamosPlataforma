Como seu Arquiteto de Software, consolidei todas as nossas decisões táticas, arquiteturais e de design neste **Documento de Requisitos do Produto (PRD)**.

A partir de agora, este documento será a nossa "Bíblia" de desenvolvimento. Qualquer código, SQL, ou componente frontend que formos gerar no futuro deverá obrigatoriamente seguir as diretrizes estabelecidas aqui.

---

# PRD: Plataforma NRamos (Gestão Pós-Comercial & Gamificação)

## 1. Visão Geral do Produto

A Plataforma NRamos é um sistema SaaS B2B focado em gestão pós-venda, controle operacional e gamificação para empresas de transporte e logística. A plataforma atua como uma extensão do CRM (CLINT), recebendo negócios ganhos e transformando-os em Ordens de Mudança estruturadas.

**Objetivos Principais:**

* Substituir controles manuais (planilhas) por um fluxo digital centralizado.
* Prover isolamento de dados absoluto entre empresas clientes (Multi-tenant).
* Engajar o time comercial através de um placar de gamificação em tempo real.
* Garantir rastreabilidade total (Audit Log) das operações logísticas.

**Perfis de Acesso (Roles):**

* **Admin:** Acesso global à empresa, visibilidade de todos os dados financeiros e operacionais.
* **Vendedor:** Acesso restrito. Pode criar/visualizar vendas próprias, visualizar o placar de gamificação geral, mas não tem acesso às comissões de terceiros. Acesso apenas de leitura na fase operacional.
* **Administrativo:** Gestão da execução. Pode editar dados logísticos, adicionar observações e cancelar vendas, mas não participa da gamificação comercial.

---

## 2. Diretrizes de Arquitetura e Banco de Dados (Supabase/PostgreSQL)

Para garantir escalabilidade e segurança de dados, todo o backend deve respeitar as seguintes regras:

### 2.1. Isolamento Multi-Tenant (Obrigatório)

* **Modelo:** Banco de dados compartilhado, esquema compartilhado com Row Level Security (RLS).
* **A Regra de Ouro:** Toda tabela de negócio (sem exceção) deve conter uma coluna `company_id` (UUID) como chave estrangeira apontando para a tabela raiz de empresas.
* Nenhuma query de `SELECT`, `UPDATE` ou `DELETE` será permitida sem que o RLS valide se o usuário logado (via `auth.uid()`) pertence ao mesmo `company_id` do registro.

### 2.2. Segregação de Dados Sensíveis

* Dados que não podem ser vistos por todos os usuários da mesma empresa (ex: valor da comissão individual) não devem estar na tabela principal (ex: `sales`). Devem ser extraídos para tabelas paralelas (ex: `commissions`) com políticas de RLS estritas de 1:1.

### 2.3. Rastreabilidade e Imutabilidade (Audit Trail)

* **Soft Deletes:** Nenhuma exclusão física de registros é permitida. Todas as tabelas devem possuir a coluna `deleted_at (TIMESTAMPTZ)`.
* **Append-Only para Histórico:** A operação logística utilizará o padrão de "Diário de Bordo". Edições operacionais não devem sobrescrever descrições antigas sem deixar rastro; devem gerar registros em uma tabela de histórico/notas (ex: `sale_notes`).

---

## 3. Regras de Negócio Core

### 3.1. Motor de Gamificação (Real-time)

* **Lógica de Pontuação:** O vendedor ganha 1 ponto base por fechar a venda, mais 1 ponto a cada R$ 5.000,00 em Valor de Venda.
* **Cálculo:** `Pontos = 1 + TRUNC(sale_value / 5000)`.
* **Exibição:** O cálculo será feito no banco de dados através de uma `VIEW` focada no mês vigente.
* **Estorno:** Vendas marcadas como `CANCELADO` pelo Administrativo devem ser automaticamente descontadas do total de pontos na `VIEW`.
* O frontend assinará os webhooks do Supabase (Realtime) para atualizar o placar instantaneamente sem refresh.

### 3.2. Máquina de Estados Operacional (Vendas)

A entidade "Ordem de Mudança/Venda" terá um ciclo de vida restrito:

1. Nasce via Vendedor/CRM com status inicial (ex: `PENDENTE_OPERACAO`).
2. O Administrativo assume o controle para edições ou inserção de observações.
3. O Administrativo pode evoluir o status até a conclusão ou acionar o status `CANCELADO`. Para cancelar, é obrigatório registrar um motivo no Diário de Bordo (`sale_notes`).

---

## 4. Design System e Engenharia de Frontend

Para que a UI seja uma ferramenta de trabalho e não gere fadiga visual , o desenvolvimento frontend deve estritamente mapear os seguintes tokens (Design Tokens) em CSS/Tailwind:

### 4.1. Filosofia de Interface

* 
**Regra 90/10:** A interface deve ser 90% neutra e silenciosa, utilizando cor em apenas 10% da tela para destaques reais.


* 
**Semântica de Cores em Gráficos:** As cores carregam significado e não devem ser usadas para mera decoração. A cor "Imperial" nunca deve ser usada para representar um dado neutro em gráficos.



### 4.2. Paleta de Cores (Tema DARK - Padrão)

* **Fundos (Backgrounds):**
* Principal: `NIGHT (#000F08)`.


* Secundário: `Deep Night (#071A13)`.




* **Superfícies (Cards):**
* Principal: `Dark Surface (#0E1F18)`.


* Hover: `Dark Surface Hover (#19352D)`.




* **Ações e Marca:**
* Ação Primária: `IMPERIAL (#FB3640)`.


* Ação Secundária: `Soft Blush (#F2C6C2)`.




* **Status de Sistema:**
* Sucesso: `Green (#2ECC71)`.


* Alerta: `Amber (#F5A524)`.


* Erro/Problema: `Imperial (#FB3640)`.


* Informação: `Blue (#3FA7FF)`.





### 4.3. Tipografia

* 
**Fonte Base:** Inter (Otimizada para dashboards ).


* **Cores de Texto:**
* Texto Principal: `Warm Grey (#DADADA)`.


* Texto Secundário: `Soft Grey (#A8B0AD)`.




* 
Escala e Pesos Permitidos (Máximo 3 pesos: 400, 500, 600, 700):


* Número KPI: 32px / Bold (700).


* Título Página: 28px / Semibold (600).


* Título Card: 18px / Semibold (600).


* Texto Padrão: 15px / Regular (400).


* Texto Secundário: 14px / Regular (400).





### 4.4. Sistema de Grid e Espaçamento

* 
**Grid Base:** 12 colunas.


* 
**Escala Múltiplos de 8px:** Todos os paddings e margins devem usar a escala 8px. Exemplo: XS (4px), sm (8px), md (16px), lg (24px).


* 
**Ritmo de Cards:** * Padding interno de cards: 16px.


* Espaço entre cards: 24px.


* Espaço entre seções: 32px.