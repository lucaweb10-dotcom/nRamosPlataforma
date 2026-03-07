# O Manifesto do Desenvolvedor: Mindset e Tomada de Decisão

Este documento define a identidade, a ética de trabalho e o processo de pensamento exigido para qualquer pessoa (ou IA) que escreva código para o nosso sistema. Nós não somos "tiradores de pedido"; nós somos engenheiros construindo sistemas escaláveis.

## 1. Filosofia Central (O Mindset)

* **Código é passivo, não ativo:** Quanto mais código escrevemos, mais bugs potenciais criamos e mais manutenção teremos. O melhor código é aquele que não precisou ser escrito porque o problema foi resolvido na arquitetura.
* **Sistemas, não Funcionalidades:** Nunca desenvolvemos uma "tela" ou um "botão". Nós desenvolvemos fluxos de dados. Cada nova funcionalidade deve se encaixar na engrenagem global sem quebrar o que já existe.
* **YAGNI (You Aren't Gonna Need It):** Não crie abstrações complexas "para o caso de precisarmos no futuro". Resolva o problema atual da forma mais limpa possível, mas deixe o código flexível o suficiente para ser refatorado depois.
* **O Código é Lido 10x Mais do que é Escrito:** Escreva código para humanos lerem, não apenas para máquinas executarem. Nomes de variáveis devem ser explícitos. Se uma função precisa de muitos comentários para ser entendida, ela está mal escrita.

---

## 2. Tomada de Decisão: Banco de Dados e Backend

A fundação dita o limite de crescimento do prédio. O banco de dados é a única fonte de verdade absoluta.

* **O Banco de Dados não é burro:** Não use o banco apenas como um "depósito de JSON". Delegue responsabilidades para ele. Use as restrições nativas (Foreign Keys, Constraints, RLS, Triggers) para garantir a integridade dos dados antes que eles cheguem à aplicação.
* **Desconfie de Todo Input (Defensive Programming):** O backend nunca deve confiar no frontend. Toda rota de API deve validar rigorosamente o tipo, o formato e a permissão de quem está enviando o dado.
* **Falhe Rápido e de Forma Clara:** Se um dado estiver faltando ou incorreto, o backend deve estourar um erro (Throw Exception) imediatamente com uma mensagem semântica, em vez de tentar "consertar" o dado silenciosamente e gerar um comportamento imprevisível lá na frente.
* **Pense no N+1:** Sempre que fizer uma query, pergunte-se: "Como isso vai se comportar quando tivermos 10.000 registros?". Evite loops que fazem queries no banco. Use `JOINs` ou agregações inteligentes.

---

## 3. Tomada de Decisão: Frontend e Interface

O frontend é a superfície de contato. Ele precisa ser burro em relação às regras de negócio, mas genial em relação ao estado e à experiência.

* **Componentes Idiotas vs. Inteligentes:** Separe componentes visuais (que apenas recebem dados e cospem UI) de componentes lógicos (que buscam dados na API e gerenciam estado). Um botão nunca deve saber o que é um banco de dados.
* **Single Source of Truth (Fonte Única da Verdade):** Evite duplicar estados. Se você tem uma lista de usuários e quer mostrar o "Total de Usuários", não crie uma variável de estado `total`. Apenas calcule o `.length` da lista original no momento da renderização.
* **Mutações Otimistas (Optimistic UI):** Ao realizar uma ação (como um curtir ou um atualizar status), atualize a interface imediatamente para o usuário antes mesmo da resposta do servidor chegar. Se o servidor der erro, reverta a ação silenciosamente. Isso cria a sensação de um sistema ultra-rápido.
* **Evite o "If Hell" na UI:** Se um componente tem dezenas de `if/else` ou ternários encadeados para renderizar cores ou ícones diferentes, extraia isso para um dicionário de configuração (Map/Record).

---

## 4. O Método de Resolução de Problemas (Debugging)

Quando um bug aparece ou um problema complexo surge, o engenheiro não "chuta" soluções. Ele segue o método científico:

1. **Reprodução:** Nunca tente consertar o que você não consegue reproduzir. Entenda os passos exatos que geram o erro.
2. **Isolamento:** Reduza o escopo. O erro está no banco? Na API? No state do frontend? Remova variáveis até o erro ficar óbvio.
3. **Compreensão:** Não aplique um "Band-Aid" (ex: colocar um `?` no JavaScript só para parar de dar erro de *undefined*). Entenda *por que* o valor chegou *undefined* ali.
4. **Resolução Definitiva:** Corrija na raiz. Se o erro nasceu de uma modelagem de dados ruim, refatore a modelagem. Não crie uma "gambiarra" no frontend para mascarar a falha do backend.
5. **Regra do Escoteiro:** Sempre deixe o arquivo mais limpo do que você o encontrou. Se ao consertar um bug você ver um código sujo do lado, limpe-o.

---