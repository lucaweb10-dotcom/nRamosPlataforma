Sua mentalidade está perfeitamente alinhada com a de um Engenheiro Front-end Sênior. O que você está descrevendo — evitar cores "soltas" no meio do código e centralizar tudo em um único arquivo — chama-se **Arquitetura de Design Tokens**.

Se um desenvolvedor colocar um `color: #FB3640` direto no código de um ícone na sidebar, ele quebra a manutenibilidade do sistema. Se amanhã a marca mudar de vermelho para roxo, teríamos que caçar esse código em centenas de arquivos. Com Design Tokens, mudamos em uma única linha e o sistema inteiro se adapta.

Como seu Arquiteto de Software, consolidei as regras dos seus documentos em um **Guia de Branding e UI/UX** focado em implementação técnica.

---

## Documento de Branding e Arquitetura UI/UX: Plataforma NRamos

### 1. Filosofia de Design e Nível de Exigência

A plataforma NRamos não é um site institucional; é uma ferramenta de trabalho logístico. Nosso nível de exigência para a UI/UX baseia-se na "ergonomia mental".

* 
**Interface Silenciosa:** O sistema deve ter 90% de cores neutras e apenas 10% de cores de destaque. Se tudo tiver cor, nada chama atenção.


* 
**Significado Consistente:** Em dashboards de BI, o cérebro do operador precisa entender o dado sem pensar. Cores carregam status e nunca devem ser usadas como mera decoração.


* 
**Foco Operacional:** Uma UI ruim gera fadiga visual e erros operacionais. Uma UI excelente torna-se invisível, permitindo que o operador apenas execute o seu trabalho.



### 2. Fundações Visuais (Tipografia e Grid)

A legibilidade extrema é obrigatória em plataformas operacionais.

* 
**Tipografia Base:** Inter (criada especificamente para dashboards).


* 
**Pesos Permitidos:** Apenas Regular (400), Semibold (600) e Bold (700) para manter a consistência visual.


* 
**Sistema de Grid e Espaçamento:** Usaremos um sistema de 12 colunas e uma escala de espaçamento estrita baseada em múltiplos de 8px (4px, 8px, 16px, 24px, 32px, 48px).



### 3. Dicionário de Cores (Design Tokens)

Aqui estabelecemos a semântica. Independentemente de ser Dark ou Light, a "função" da cor no código permanece a mesma.

**Identidade e Ações (Ambos os Temas):**

* 
**Brand Primary (Ação Primária):** IMPERIAL `#FB3640` (Comunica autoridade militar-operacional ).


* 
**Brand Hover:** Imperial Strong `#FF4A54`.


* 
**Brand Secondary (Ação Secundária):** Soft Blush `#F2C6C2` (Comunica o lado humano ).



**Cores de Status / BI (Ambos os Temas):**

* 
**Success (Positivo):** Green `#2ECC71`.


* 
**Warning (Atenção):** Amber `#F5A524`.


* 
**Error (Problema sistêmico/Cancelamento):** Imperial `#FB3640`.


* 
**Info (Neutro/Informativo):** Blue `#3FA7FF`.



**Tema DARK (Padrão):**
A cor base escura reduz a fadiga visual e faz os dados "flutuarem".

* 
**Background Principal:** NIGHT `#000F08`.


* 
**Background Secundário:** Deep Night `#071A13`.


* 
**Surface (Cards):** Dark Surface `#0E1F18`.


* 
**Surface Secundário:** Dark Surface Soft `#142922`.


* 
**Surface Hover:** Dark Surface Hover `#19352D`.


* 
**Texto Principal:** Warm Grey `#DADADA` (Evita o branco puro que cansa a vista).


* 
**Texto Secundário:** Soft Grey `#A8B0AD`.



**Tema LIGHT:**
Não é apenas uma inversão, mas uma adaptação mantendo a identidade.

* 
**Background Principal:** Light Surface `#F7F8F8`.


* 
**Background Secundário:** Light Surface Soft `#ECEEEE`.


* 
**Surface (Cards):** White `#FFFFFF`.


* 
**Surface Secundário:** Soft Card `#F2F3F3`.


* 
**Borda de Card:** Light Border `#E1E4E4`.


* 
**Texto Principal:** Dark Text `#0F1A16`.


* 
**Texto Secundário:** Soft Text `#5E6A66`.



---

### 4. Arquitetura de Código Front-end (A Centralização)

Para garantirmos que a sua regra ("centralizar em um lugar só") seja cumprida rigorosamente, usaremos **Variáveis CSS** injetadas na raiz do projeto.

Se formos usar um framework moderno (como React/Next.js com Tailwind CSS), a estrutura do seu arquivo global de estilos (`globals.css`) será exatamente assim:

```css
/* ARQUIVO CENTRAL DE TOKENS (globals.css) */

/* 1. TEMA LIGHT (Padrão raiz) */
:root {
  /* Brand */
  --color-brand-primary: #FB3640;
  --color-brand-hover: #FF4A54;
  --color-brand-secondary: #F2C6C2;

  /* Status */
  --color-status-success: #2ECC71;
  --color-status-warning: #F5A524;
  --color-status-error: #FB3640;
  --color-status-info: #3FA7FF;

  /* Backgrounds & Surfaces (LIGHT) */
  --color-bg-primary: #F7F8F8;
  --color-bg-secondary: #ECEEEE;
  --color-surface-card: #FFFFFF;
  --color-surface-soft: #F2F3F3;
  --color-border-card: #E1E4E4;

  /* Typography (LIGHT) */
  --color-text-primary: #0F1A16;
  --color-text-secondary: #5E6A66;
}

/* 2. TEMA DARK (Sobrescreve as variáveis estruturais) */
[data-theme="dark"], .dark {
  /* Backgrounds & Surfaces (DARK) */
  --color-bg-primary: #000F08;
  --color-bg-secondary: #071A13;
  --color-surface-card: #0E1F18;
  --color-surface-soft: #142922;
  --color-surface-hover: #19352D;
  --color-border-card: #142922; /* Mesclando com soft no dark */

  /* Typography (DARK) */
  --color-text-primary: #DADADA;
  --color-text-secondary: #A8B0AD;
}

```

E no seu arquivo de configuração (ex: `tailwind.config.js`), nós mapeamos esses tokens:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        background: 'var(--color-bg-primary)',
        surface: 'var(--color-surface-card)',
        brand: 'var(--color-brand-primary)',
        textMain: 'var(--color-text-primary)',
        /* ... outros mapeamentos ... */
      }
    }
  }
}

```

**Como isso funciona na prática para os desenvolvedores?**
Quando o desenvolvedor for criar aquele ícone na sidebar que você mencionou, ele **nunca** fará isso:
❌ `<Icon color="#DADADA" />`

Ele será obrigado pela arquitetura a fazer isso:
✅ `<Icon className="text-textMain" />`

Se o usuário mudar do modo Dark para o modo Light, a variável `--color-text-primary` muda automaticamente de `#DADADA` para `#0F1A16` na raiz do sistema, e o ícone atualiza sozinho sem o desenvolvedor precisar programar nenhuma lógica extra ("if dark mode then...").
