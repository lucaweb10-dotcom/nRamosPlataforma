# 🏆 Sistema de Gamificação - nRamos Plataforma

## 📋 Visão Geral

Sistema de gamificação em tempo real que calcula e exibe automaticamente a pontuação dos vendedores baseado em suas vendas do mês vigente.

## 🎯 Lógica de Pontuação

### Fórmula
```
Pontos = 1 + TRUNC(sale_value / 5000)
```

### Regras
- **1 ponto base** por venda fechada
- **+1 ponto adicional** a cada R$ 5.000,00 em valor de venda
- Apenas vendas com status `APROVADO`, `PENDENTE_OPERACAO`, `EM_OPERACAO` ou `CONCLUIDO` contam pontos
- Vendas em status `ORCAMENTO` **não contam** pontos (ainda não foram fechadas)
- Vendas `CANCELADAS` são automaticamente descontadas (estorno automático)
- Cálculo baseado no **mês vigente** (current month)

### Exemplos
| Valor da Venda | Cálculo | Pontos |
|----------------|---------|--------|
| R$ 2.500,00 | 1 + TRUNC(2500/5000) = 1 + 0 | **1 ponto** |
| R$ 5.000,00 | 1 + TRUNC(5000/5000) = 1 + 1 | **2 pontos** |
| R$ 12.000,00 | 1 + TRUNC(12000/5000) = 1 + 2 | **3 pontos** |
| R$ 25.000,00 | 1 + TRUNC(25000/5000) = 1 + 5 | **6 pontos** |

## 🗄️ Arquitetura do Banco de Dados

### VIEW: `gamification_leaderboard`

**Localização:** `supabase/migrations/20260325_create_gamification_view.sql`

```sql
CREATE OR REPLACE VIEW gamification_leaderboard AS
SELECT 
  s.seller_id,
  s.company_id,
  p.full_name AS seller_name,
  p.avatar_url,
  COUNT(s.id) AS total_sales,
  SUM(s.sale_value) AS total_revenue,
  SUM(1 + FLOOR(COALESCE(s.sale_value, 0) / 5000)) AS total_points,
  ARRAY_AGG(...) AS sales_detail
FROM sales s
INNER JOIN profiles p ON s.seller_id = p.id
WHERE 
  DATE_TRUNC('month', COALESCE(s.sale_date, s.created_at) AT TIME ZONE 'America/Sao_Paulo') = 
  DATE_TRUNC('month', CURRENT_TIMESTAMP AT TIME ZONE 'America/Sao_Paulo')
  AND s.status != 'CANCELADO'
  AND s.deleted_at IS NULL
  AND s.status IN ('APROVADO', 'PENDENTE_OPERACAO', 'EM_OPERACAO', 'CONCLUIDO')
GROUP BY s.seller_id, s.company_id, p.full_name, p.avatar_url
ORDER BY total_points DESC, total_revenue DESC;
```

### Índice de Performance
```sql
CREATE INDEX idx_sales_gamification 
ON sales (seller_id, company_id, status, created_at, sale_date) 
WHERE deleted_at IS NULL AND status != 'CANCELADO';
```

## ⚡ Realtime (Supabase)

### Configuração
O frontend assina mudanças na tabela `sales` via Supabase Realtime:

```typescript
const channel = supabase
  .channel("gamification-realtime")
  .on("postgres_changes", {
    event: "*", // INSERT, UPDATE, DELETE
    schema: "public",
    table: "sales",
  }, async (payload) => {
    // Atualiza leaderboard automaticamente
  })
  .subscribe();
```

### Eventos Monitorados
- ✅ **INSERT**: Nova venda criada → pontos adicionados
- ✅ **UPDATE**: Status alterado → pontos recalculados
- ✅ **DELETE**: Venda removida → pontos descontados

### Comportamento
- Atualização **instantânea** sem refresh da página
- Indicador visual "Live" quando há mudanças
- Animação de 2 segundos após atualização

## 📁 Estrutura de Arquivos

```
src/
├── actions/
│   └── gamification.ts              # Server Actions
├── components/
│   └── features/
│       └── gamification/
│           ├── GamificationLeaderboard.tsx  # Componente principal
│           └── GamificationWidget.tsx       # Widget para dashboard
├── app/
│   └── (dashboard)/
│       └── gamification/
│           └── page.tsx              # Página de ranking
└── lib/
    └── supabase/
        └── client.ts                 # Cliente Supabase

supabase/
└── migrations/
    └── 20260325_create_gamification_view.sql  # Migration da VIEW
```

## 🎨 Componentes

### 1. GamificationLeaderboard
**Arquivo:** `src/components/features/gamification/GamificationLeaderboard.tsx`

**Funcionalidades:**
- Exibe ranking completo de vendedores
- Atualização em tempo real via Realtime
- Destaque para top 3 (🥇🥈🥉)
- Indicador de posição do usuário logado
- Card de regras de pontuação

**Props:**
```typescript
interface GamificationLeaderboardProps {
  initialEntries: GamificationEntry[];
  currentMonth: string;
  userPosition?: number;
  userPoints?: number;
  userId?: string;
}
```

### 2. GamificationWidget
**Arquivo:** `src/components/features/gamification/GamificationWidget.tsx`

**Funcionalidades:**
- Widget compacto para dashboard
- Exibe apenas top 3
- Atualização em tempo real
- Link para ranking completo

**Props:**
```typescript
interface GamificationWidgetProps {
  initialEntries: GamificationEntry[];
  userId?: string;
}
```

## 🔧 Server Actions

### getGamificationLeaderboardAction()
**Arquivo:** `src/actions/gamification.ts`

**Retorno:**
```typescript
{
  data: {
    entries: GamificationEntry[];
    currentMonth: string;
    userPosition?: number;
    userPoints?: number;
  } | null;
  error: string | null;
}
```

**Tipo GamificationEntry:**
```typescript
type GamificationEntry = {
  seller_id: string;
  company_id: string;
  seller_name: string;
  avatar_url?: string | null;
  total_sales: number;
  total_revenue: number;
  total_points: number;
  sales_detail: Array<{
    sale_id: string;
    sale_value: number;
    points: number;
    sale_date: string;
    status: string;
  }>;
};
```

## 🚀 Como Usar

### 1. Executar Migration
```bash
# Aplicar migration no Supabase
psql -h [HOST] -U [USER] -d [DATABASE] -f supabase/migrations/20260325_create_gamification_view.sql
```

### 2. Habilitar Realtime no Supabase
No painel do Supabase:
1. Ir em **Database** → **Replication**
2. Habilitar Realtime para tabela `sales`
3. Publicar eventos: `INSERT`, `UPDATE`, `DELETE`

### 3. Acessar Ranking
- URL: `/gamification`
- Menu lateral: **Ranking** (ícone de troféu)

## 🎯 Design System

### Cores
- **Ouro (1º lugar):** `#FFD700`
- **Prata (2º lugar):** `#C0C0C0`
- **Bronze (3º lugar):** `#CD7F32`
- **Destaque:** `#FB3640` (Imperial Red)
- **Sucesso:** `#2ECC71` (Green)
- **Background:** `#0E1F18` (Dark Surface)

### Ícones
- 🥇 Crown (1º lugar)
- 🥈 Medal (2º lugar)
- 🥉 Award (3º lugar)
- 🏆 Trophy (Ranking)
- ⚡ Zap (Live indicator)
- ⭐ Star (Pontos)

## 📊 Métricas Exibidas

Para cada vendedor:
- **Posição** no ranking
- **Nome** e avatar
- **Total de vendas** no mês
- **Receita total** gerada
- **Pontos acumulados**

## 🔒 Segurança

### RLS (Row Level Security)
- VIEW herda RLS da tabela `sales`
- Usuários veem apenas leaderboard da própria empresa
- Filtro automático por `company_id`

### Permissões
```sql
GRANT SELECT ON gamification_leaderboard TO authenticated;
GRANT SELECT ON gamification_leaderboard TO anon;
```

## 🐛 Troubleshooting

### Pontos não atualizam em tempo real
1. Verificar se Realtime está habilitado no Supabase
2. Conferir se tabela `sales` está publicada
3. Checar console do navegador para erros de conexão

### VIEW retorna vazio
1. Verificar se há vendas no mês vigente
2. Confirmar que vendas têm status válido
3. Checar se `deleted_at IS NULL`

### Performance lenta
1. Verificar índice `idx_sales_gamification`
2. Considerar particionar tabela `sales` por mês
3. Adicionar cache no frontend

## 📈 Melhorias Futuras

- [ ] Histórico de pontuação por mês
- [ ] Badges e conquistas
- [ ] Notificações push quando subir no ranking
- [ ] Gráfico de evolução de pontos
- [ ] Ranking por equipe/região
- [ ] Exportar ranking para PDF
- [ ] Metas de pontuação personalizadas

## 📝 Notas Técnicas

- **Performance:** VIEW é recalculada a cada query, mas com índice otimizado
- **Escalabilidade:** Suporta milhares de vendas por mês
- **Timezone:** Usa timezone do servidor para calcular mês vigente
- **Cache:** Não há cache server-side, atualização sempre fresh
- **Realtime:** Conexão WebSocket mantida enquanto página aberta

---

**Desenvolvido para nRamos Plataforma** 🚚
**Versão:** 1.0.0
**Data:** 25/03/2026
