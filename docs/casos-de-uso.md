# Casos de uso

## Convenções

O [`README.md`](../README.md) é a fonte dos requisitos RF/RNF, regras de negócio RN e matriz de permissões. IDs aqui referem-se apenas aos IDs consolidados nele. Mecânicas têm fonte em [`regras-do-rpg.md`](regras-do-rpg.md). Decisões propostas são registradas uma única vez em [Planejamento](planejamento.md#decisoes-pendentes) e não autorizam implementação.

### Comportamentos transversais

- Exceto nos fluxos de autenticação, recuperação e convite, o ator deve estar autenticado.
- Antes de ler ou alterar, o sistema verifica papel, permissão e vínculo da ficha; falha nega a operação sem revelar dados privados.
- O sistema valida dados com base nos RF/RN e regras autorais aplicáveis. Regra ausente não é inferida.
- Em qualquer gravação, a interface só indica **salvo** após confirmação do serviço. Falha é informada e não se apresenta o estado novo como persistido.
- Cancelamento antes da confirmação não deve alterar os dados confirmados previamente.

## Atores

- **Mestre:** administra contas/acesso, fichas e conteúdos privados, conforme decisões aprovadas.
- **Jogador:** consulta e altera apenas dados autorizados de fichas vinculadas à própria conta.
- **Serviço de autenticação/e-mail/persistência:** ator secundário conceitual nos casos em que confirma autenticação, envio ou gravação. Tecnologia e integração são decisões técnicas separadas.

## Diagramas

### Ciclo de vida de ficha

```mermaid
flowchart TD
  A[Mestre inicia ficha] --> B[Seleciona tipo e modelo permitidos]
  B --> C[Preenche campos aplicáveis]
  C --> D{Salvar rascunho?}
  D -->|Sim| E[Solicita gravação e aguarda confirmação]
  D -->|Não| F[Valida requisitos e regras documentadas]
  E --> F
  F -->|Válida| G[Confirma conclusão e estado ativo]
  F -->|Inválida ou regra pendente| H[Apresenta pendências; não conclui]
```

### Atualização de recurso com persistência

```mermaid
sequenceDiagram
  actor U as Usuário autorizado
  participant S as Sistema
  participant P as Serviço de persistência
  U->>S: Informa novo valor atual
  S->>S: Verifica acesso e limites documentados
  alt inválido ou não autorizado
    S-->>U: Rejeita e informa motivo seguro
  else válido
    S->>P: Solicita gravação
    alt confirmado
      P-->>S: Confirma
      S-->>U: Atualiza apresentação como salva
    else falhou
      P-->>S: Falha
      S-->>U: Informa que a alteração não foi salva
    end
  end
```

## Casos de uso

### UC-01 — Gerenciar sessão

- **Objetivo/ator:** autenticar-se ou encerrar sessão; Mestre ou Jogador. Serviço de autenticação secundário.
- **Relacionados:** RF-01, RF-03, RF-06; RNF-04, RNF-05; RN-01, RN-02, RN-09.
- **Precondições/gatilho:** para entrar, conta habilitada e credenciais disponíveis; para sair, sessão ativa. Ator solicita entrar ou encerrar.
- **Fluxo principal:** 1. No login, ator informa credenciais e sistema valida conta/papel. 2. Sistema abre área autorizada. 3. No encerramento, ator solicita saída, serviço confirma e sistema encerra acesso.
- **Alternativas/exceções:** credenciais inválidas ou conta revogada são rejeitadas sem revelar conteúdo; cancelamento mantém estado anterior; falha do serviço não é mostrada como sucesso.
- **Pós-condições:** sucesso: sessão iniciada ou encerrada conforme ação; falha: nenhuma transição é anunciada sem confirmação.
- **Aceitação:** somente conta autorizada entra; papel não pode ser elevado pelo usuário; logout remove acesso à área autenticada.

### UC-03 — Recuperar acesso

- **Objetivo/ator:** solicitar recuperação de senha; Mestre ou Jogador. Serviços de autenticação/e-mail secundários.
- **Relacionados:** RF-01; RNF-04, RNF-07, RNF-22; RN-01, RN-09.
- **Precondições/gatilho:** usuário informa endereço de conta e inicia recuperação.
- **Fluxo principal:** 1. Sistema recebe solicitação. 2. Serviço envia instrução segura ao endereço elegível. 3. Usuário segue a instrução e define nova senha pelo serviço. 4. Sistema apresenta resultado confirmado.
- **Alternativas/exceções:** resposta não permite enumerar contas; serviço indisponível é informado sem declarar senha alterada.
- **Pós-condições:** senha só é considerada alterada mediante confirmação do serviço; em falha, credencial permanece não confirmada.
- **Aceitação:** processo não revela existência de conta nem expõe token/segredo.

### UC-04 — Convidar e gerenciar acesso de jogador

- **Objetivo/ator:** administrar acesso de jogador; Mestre. Serviço de e-mail/autenticação secundário.
- **Relacionados:** RF-03, RF-05, RF-06; RNF-04, RNF-05, RNF-07, RNF-22; RN-01, RN-02, RN-04, RN-09.
- **Precondições/gatilho:** Mestre autenticado; convite/revogação conforme propostas aprovadas; Mestre seleciona conta ou solicita convite.
- **Fluxo principal:** 1. Sistema apresenta usuários administráveis. 2. Mestre informa e-mail para convite ou seleciona jogador. 3. Sistema valida autorização. 4. Para convite, serviço envia convite e jogador define senha; para acesso, Mestre altera estado. 5. Sistema confirma somente após retorno do serviço.
- **Alternativas/exceções:** Mestre cancela; convite duplicado/inválido ou falha de serviço é comunicado. Revogação não apaga ficha. Jogador não pode administrar permissões.
- **Pós-condições:** estado de acesso/convite atualizado após confirmação; falha não altera o estado confirmado.
- **Aceitação:** sem cadastro público e com um mestre inicial somente se aprovados; revogação preserva ficha; convite exige ação de mestre.

### UC-06 — Criar, salvar e concluir ficha

- **Objetivo/ator:** criar ficha e salvá-la incompleta ou concluída; Mestre. Serviço de persistência secundário.
- **Relacionados:** RF-07, RF-12, RF-13, RF-25, RF-26, RF-28, RF-30, RF-33, RF-35, RF-37, RF-38, RF-40, RF-51, RF-52, RF-60, RF-62, RF-67; RNF-08, RNF-09, RNF-10, RNF-17; RN-06, RN-11, RN-18, RN-19, RN-20, RN-21, RN-22, RN-29, RN-30, RN-36.
- **Precondições/gatilho:** Mestre autorizado inicia ficha; tipo/modelo disponível conforme decisões aprovadas.
- **Fluxo principal:** 1. Mestre seleciona tipo e modelo. 2. Preenche campos aplicáveis. 3. Pode solicitar salvamento manual de rascunho; sistema permite incompletude e aguarda confirmação. 4. Para concluir, sistema valida campos/regras documentados e calcula derivados disponíveis. 5. Mestre confirma conclusão. 6. Sistema persiste e então identifica ficha como ativa.
- **Alternativas/exceções:** NPC simplificado disponível apenas se aprovado e sem alterar regras do RPG; Mestre pode continuar rascunho. Dados inválidos são destacados. Regra/fórmula ausente bloqueia apenas validação/conclusão que dependa dela, sem inferência. Falha não mostra ficha como salva/ativa.
- **Pós-condições:** sucesso: rascunho confirmado ou ficha completa ativa; falha: estado anterior preservado e erro comunicado.
- **Aceitação:** rascunhos incompletos permitidos; ficha completa só conclui quando satisfaz regras aplicáveis; nenhuma fórmula inventada; salvamento confirmado.

### UC-09 — Editar ficha

- **Objetivo/ator:** alterar ficha conforme matriz; Mestre (e Jogador nos campos permitidos, descrito em UC-23 a UC-29).
- **Relacionados:** RF-09, RF-18, RF-24, RF-25, RF-26, RF-28, RF-30, RF-33, RF-35, RF-37, RF-38, RF-40, RF-41, RF-47, RF-50, RF-51, RF-52, RF-56, RF-60, RF-62, RF-64, RF-69, RF-70; RNF-05, RNF-08, RNF-09; RN-03, RN-04, RN-07, RN-08, RN-11, RN-21, RN-22, RN-41.
- **Precondições/gatilho:** ficha acessível e editável pelo ator; ator solicita edição.
- **Fluxo principal:** 1. Sistema apresenta campos editáveis autorizados. 2. Ator altera dados. 3. Sistema valida permissão e regra aplicável. 4. Recalcula derivados documentados de ficha completa. 5. Persiste e confirma resultado.
- **Alternativas/exceções:** cancelamento mantém última versão confirmada; campo não autorizado/regra pendente é rejeitado; falha de persistência é comunicada.
- **Pós-condições:** sucesso: alterações autorizadas persistidas; falha: não são apresentadas como salvas.
- **Aceitação:** derivados de ficha completa não editáveis diretamente; jogador somente altera campos permitidos na matriz aprovada.

### UC-10 — Vincular ou desvincular personagem

- **Objetivo/ator:** associar ou remover associação entre PJ e conta; Mestre.
- **Relacionados:** RF-05, RF-06, RF-11; RNF-05, RNF-06, RNF-08; RN-03, RN-04, RN-06, RN-09.
- **Precondições/gatilho:** Mestre autenticado; ficha/conta elegíveis; seleciona vincular ou desvincular.
- **Fluxo principal:** 1. Sistema apresenta vínculo atual. 2. Mestre escolhe conta ou desvinculação. 3. Sistema verifica permissão e conflito. 4. Mestre confirma. 5. Serviço persiste e sistema confirma.
- **Alternativas/exceções:** cancelamento preserva vínculo; conflito de vínculo único impede operação até ação explícita de desvincular; falha não altera o status apresentado.
- **Pós-condições:** sucesso: vínculo atualizado, ficha preservada; falha: vínculo anterior permanece.
- **Aceitação:** só Mestre opera; jogador só ganha acesso após confirmação e vínculo válido; unicidade depende de aprovação.

### UC-12 — Consultar, pesquisar e filtrar biblioteca do mestre

- **Objetivo/ator:** localizar fichas administradas; Mestre.
- **Relacionados:** RF-08, RF-16, RF-65; RNF-04, RNF-05, RNF-13; RN-01, RN-04, RN-40, RN-41.
- **Precondições/gatilho:** Mestre autenticado abre biblioteca ou informa termo/filtros.
- **Fluxo principal:** 1. Sistema valida papel. 2. Apresenta fichas no escopo autorizado. 3. Mestre pesquisa/filtra. 4. Sistema apresenta resultados e permite abrir UC-22.
- **Alternativas/exceções:** lista vazia é indicada; filtros inválidos são explicados; erro de consulta não gera lista parcial enganosa.
- **Pós-condições:** resultados autorizados apresentados; falha não revela dados externos.
- **Aceitação:** pesquisa não contorna autorização; arquivados são identificáveis segundo política aprovada.

### UC-13 — Criar e manter NPC

- **Objetivo/ator:** criar, consultar e editar NPC privado; Mestre. Exclusão segue UC-18.
- **Relacionados:** RF-07, RF-09, RF-13, RF-51, RF-52, RF-67; RNF-05, RNF-06, RNF-08, RNF-09; RN-05, RN-11, RN-19, RN-20, RN-29, RN-37, RN-41.
- **Precondições/gatilho:** Mestre autenticado inicia operação em NPC.
- **Fluxo principal:** 1. Sistema apresenta biblioteca privada. 2. Mestre cria ou seleciona NPC. 3. Seleciona modelo permitido e preenche/edita campos. 4. Sistema valida regras aplicáveis. 5. Persiste e confirma.
- **Alternativas/exceções:** ficha simplificada somente para NPC se aprovada; seleção livre/manual não implica alteração de regra autoral. Sem regra necessária, sistema não infere. Jogador não acessa; falha não confirma alteração.
- **Pós-condições:** NPC confirmado como persistido e privado; em falha estado anterior mantido.
- **Aceitação:** apenas Mestre gerencia; NPC é privado; diferenças de modelo seguem decisão aprovada.

### UC-15 — Duplicar ficha

- **Objetivo/ator:** criar cópia independente; Mestre.
- **Relacionados:** RF-14; RNF-05, RNF-08, RNF-09; RN-06, RN-38, RN-41.
- **Precondições/gatilho:** Mestre acessa ficha e solicita duplicação.
- **Fluxo principal:** 1. Sistema identifica origem. 2. Mestre confirma. 3. Sistema cria ficha independente e persiste. 4. Confirma a nova ficha.
- **Alternativas/exceções:** cancelamento não cria cópia; falha de gravação não é sucesso; campos copiados seguem política ainda a definir.
- **Pós-condições:** cópia independente criada; origem intacta.
- **Aceitação:** alterações na cópia não modificam origem; sem duplicação para jogador.

### UC-16 — Arquivar ou restaurar ficha

- **Objetivo/ator:** alterar estado administrativo preservando dados; Mestre.
- **Relacionados:** RF-15; RNF-05, RNF-09; RN-04, RN-40, RN-41.
- **Precondições/gatilho:** Mestre seleciona ficha ativa para arquivar ou arquivada para restaurar.
- **Fluxo principal:** 1. Sistema apresenta estado. 2. Mestre escolhe transição e confirma. 3. Serviço persiste. 4. Sistema atualiza lista após confirmação.
- **Alternativas/exceções:** cancelamento mantém estado; morte/estado narrativo não dispara transição; estado incompatível ou falha é informado.
- **Pós-condições:** sucesso: estado administrativo alterado; falha: ficha permanece no estado confirmado anterior.
- **Aceitação:** arquivar não exclui; restaurar não altera conteúdo; estado não representa condição física ou narrativa.

### UC-18 — Excluir ficha

- **Objetivo/ator:** excluir personagem por ação explícita; Mestre.
- **Relacionados:** RF-10; RNF-05, RNF-08, RNF-09; RN-06, RN-39, RN-41.
- **Precondições/gatilho:** Mestre autorizado seleciona exclusão.
- **Fluxo principal:** 1. Sistema identifica ficha. 2. Solicita confirmação. 3. Mestre confirma. 4. Serviço executa e confirma. 5. Sistema informa exclusão.
- **Alternativas/exceções:** cancelamento preserva ficha; política de retenção/efeito em mídia ou vínculo não definida bloqueia o caso; falha não anuncia exclusão.
- **Pós-condições:** sucesso conforme política aprovada; falha mantém estado anterior.
- **Aceitação:** confirmação obrigatória e operador Mestre; não confundir arquivamento com exclusão.

### UC-19 — Gerenciar anotações privadas do mestre

- **Objetivo/ator:** criar, consultar, editar ou remover notas privadas; Mestre.
- **Relacionados:** RF-69; RNF-05, RNF-07, RNF-08; RN-04, RN-10, RN-41.
- **Precondições/gatilho:** Mestre tem acesso à ficha e abre notas privadas.
- **Fluxo principal:** 1. Sistema valida papel. 2. Apresenta notas. 3. Mestre altera. 4. Serviço confirma gravação. 5. Sistema apresenta estado salvo.
- **Alternativas/exceções:** sem notas, apresenta vazio; Jogador recebe negação sem conteúdo; falha não marca como salva.
- **Pós-condições:** nota privada persistida ou estado anterior mantido.
- **Aceitação:** dados não são retornados ao jogador em interfaces, respostas ou erros.

### UC-21 — Consultar personagens vinculados

- **Objetivo/ator:** listar fichas vinculadas; Jogador.
- **Relacionados:** RF-06, RF-71; RNF-04, RNF-05, RNF-13; RN-01, RN-03, RN-41.
- **Precondições/gatilho:** Jogador autenticado abre painel.
- **Fluxo principal:** 1. Sistema identifica conta. 2. Recupera fichas vinculadas autorizadas. 3. Apresenta lista e permite abrir UC-22.
- **Alternativas/exceções:** lista vazia indicada; acesso revogado negado; falha de consulta não expõe resultado parcial como completo.
- **Pós-condições:** somente fichas próprias apresentadas.
- **Aceitação:** isolamento por vínculo; múltiplos personagens por jogador e unicidade de vínculo dependem de decisão aprovada.

### UC-22 — Visualizar ficha autorizada

- **Objetivo/ator:** consultar informações de ficha; Mestre ou Jogador.
- **Relacionados:** RF-08, RF-38, RF-40, RF-52, RF-65, RF-67, RF-71; RNF-04, RNF-05, RNF-14; RN-01, RN-03, RN-04, RN-05, RN-10, RN-21, RN-41.
- **Precondições/gatilho:** ator autenticado seleciona ficha acessível.
- **Fluxo principal:** 1. Sistema verifica permissão e vínculo. 2. Obtém campos autorizados. 3. Apresenta conteúdo e derivados calculados quando fórmula estiver definida.
- **Alternativas/exceções:** conteúdo/fórmula pendente é identificado sem valor inventado; ficha indisponível ou falha é comunicada sem revelar conteúdo.
- **Pós-condições:** dados autorizados exibidos; sem autorização, nenhum dado privado retornado.
- **Aceitação:** notas privadas ocultas; jogador só vê fichas vinculadas; derivados completos não são campos editáveis.

### UC-23 — Atualizar informações narrativas e anotações pessoais

- **Objetivo/ator:** editar campos narrativos e notas pessoais permitidos; Mestre ou Jogador conforme matriz aprovada.
- **Relacionados:** RF-09, RF-18, RF-24; RNF-05, RNF-08, RNF-09; RN-03, RN-07, RN-08, RN-41.
- **Precondições/gatilho:** ator acessa ficha e seleciona campo permitido.
- **Fluxo principal:** 1. Sistema apresenta campos editáveis. 2. Ator altera. 3. Sistema valida permissão/conteúdo. 4. Solicita gravação. 5. Confirma salvamento.
- **Alternativas/exceções:** nome/idade em leitura para Jogador conforme proposta; cancelamento preserva versão salva; campo negado ou persistência falha é informada.
- **Pós-condições:** somente dados permitidos persistidos.
- **Aceitação:** não concede edição por inferência; notas pessoais nunca se confundem com notas privadas do Mestre.

### UC-24 — Gerenciar retrato

- **Objetivo/ator:** adicionar, substituir ou remover retrato; Mestre ou Jogador conforme matriz aprovada.
- **Relacionados:** RF-09, RF-17; RNF-05, RNF-07, RNF-08; RN-03, RN-08, RN-41.
- **Precondições/gatilho:** ficha acessível e arquivo/ação selecionados.
- **Fluxo principal:** 1. Sistema valida autorização, formato e tamanho definidos. 2. Solicita armazenamento. 3. Aguarda confirmação. 4. Atualiza retrato e status.
- **Alternativas/exceções:** cancelamento preserva retrato anterior; formato/limite inválido rejeitado; falha não indica substituição concluída.
- **Pós-condições:** retrato confirmado ou anterior mantido.
- **Aceitação:** retrato é privado conforme ficha; limites concretos dependem da decisão registrada no planejamento.

### UC-25 — Atualizar recursos

- **Objetivo/ator:** alterar PV, PE ou PM atuais; Mestre ou Jogador conforme matriz aprovada.
- **Relacionados:** RF-41; RNF-05, RNF-08, RNF-09; RN-03, RN-08, RN-23, RN-24.
- **Precondições/gatilho:** ficha acessível; ator solicita alteração.
- **Fluxo principal:** 1. Sistema apresenta valor atual e máximo. 2. Ator informa valor. 3. Sistema valida limites documentados. 4. Persiste e aguarda confirmação. 5. Atualiza apresentação; para PM, atualiza estado de Moral conforme regra documentada.
- **Alternativas/exceções:** cancelar/valor igual não altera; negativo, acima do máximo, sem autorização ou falha são rejeitados/informados.
- **Pós-condições:** sucesso: valor persistido; falha: não apresentado como salvo.
- **Aceitação:** limites respeitados, estado de Moral recalculado conforme regra, falha de persistência visível.

### UC-26 — Gerenciar inventário

- **Objetivo/ator:** adicionar, remover, alterar itens e marcar equipamentos ativos; Mestre ou Jogador conforme matriz aprovada.
- **Relacionados:** RF-51, RF-52, RF-64; RNF-05, RNF-08, RNF-09; RN-03, RN-08, RN-29, RN-30, RN-37, RN-41.
- **Precondições/gatilho:** ficha acessível; ator seleciona operação de inventário.
- **Fluxo principal:** 1. Sistema apresenta conteúdo permitido. 2. Ator altera item/quantidade/equipamento ativo. 3. Sistema valida catálogo, quantidade e autorização. 4. Persiste alteração e confirma.
- **Alternativas/exceções:** item customizado somente por Mestre conforme RF-64; quantidade inválida, conteúdo não documentado, negação ou falha não são confirmados.
- **Pós-condições:** inventário atualizado após confirmação.
- **Aceitação:** quantidade não negativa; item personalizado não modifica catálogo padrão; sem automação fora do escopo.

### UC-27 — Gerenciar moedas e patrimônio

- **Objetivo/ator:** registrar moedas/equivalências e validar orçamento inicial; Mestre ou Jogador conforme matriz aprovada.
- **Relacionados:** RF-60, RF-62; RNF-05, RNF-08, RNF-09; RN-08, RN-30.
- **Precondições/gatilho:** ficha acessível; operação monetária solicitada.
- **Fluxo principal:** 1. Sistema apresenta valores. 2. Ator informa alteração/compra. 3. Sistema valida dados usando regras autorizadas de [Regras do RPG](regras-do-rpg.md). 4. Persiste e confirma.
- **Alternativas/exceções:** consulta sem alteração; valores negativos ou compra inválida rejeitados; regra de orçamento pendente bloqueia validação dependente; falha não mostra como salvo.
- **Pós-condições:** alteração válida persistida ou estado anterior mantido.
- **Aceitação:** conversão e patrimônio usam somente valores documentados; dinheiro inicial e orçamento não são confundidos.

### UC-28 — Atualizar durabilidade

- **Objetivo/ator:** alterar durabilidade de equipamento; Mestre ou Jogador conforme matriz aprovada.
- **Relacionados:** RF-56; RNF-05, RNF-08, RNF-09; RN-03, RN-08, RN-36.
- **Precondições/gatilho:** equipamento possui limite documentado e ator autorizado solicita mudança.
- **Fluxo principal:** 1. Sistema apresenta atual/máximo. 2. Ator informa valor. 3. Sistema valida limites. 4. Persiste e confirma.
- **Alternativas/exceções:** cancelamento não altera; sem máximo definido, não inferir; valor inválido/sem permissão/falha rejeitado.
- **Pós-condições:** sucesso persistido dentro do limite; falha não confirmada.
- **Aceitação:** valor atual não supera máximo documentado.

### UC-29 — Gerenciar condições

- **Objetivo/ator:** adicionar, consultar, atualizar ou remover condição; Mestre ou Jogador conforme matriz aprovada.
- **Relacionados:** RF-47; RNF-05, RNF-08, RNF-09; RN-03, RN-08, RN-27, RN-28, RN-41.
- **Precondições/gatilho:** ficha acessível; condição/limite aplicável documentado.
- **Fluxo principal:** 1. Sistema apresenta condições documentadas. 2. Ator altera registro/intensidade. 3. Sistema valida autorização e limites. 4. Persiste e confirma.
- **Alternativas/exceções:** cancelamento não altera; regra/efeito/limite não documentado não é inventado; falha não indica gravação concluída.
- **Pós-condições:** condição persistida; nenhum efeito automatizado fora do escopo.
- **Aceitação:** limites autorais respeitados e nenhuma automação de combate adicionada.

## Matriz de rastreabilidade

| Caso | RF consolidados | RN | Ator | Prioridade | Situação |
|---|---|---|---|---|---|
| UC-01 | RF-01, RF-03, RF-06 | RN-01, RN-02, RN-09 | Mestre/Jogador | Essencial | Revisão |
| UC-03 | RF-01 | RN-01, RN-09 | Mestre/Jogador | Essencial | Recuperação depende do serviço |
| UC-04 | RF-03, RF-05, RF-06 | RN-01, RN-02, RN-04, RN-09 | Mestre | Essencial | Convite/revogação propostos |
| UC-06 | RF-07, RF-12, RF-13, RF-25, RF-26, RF-28, RF-30, RF-33, RF-35, RF-37, RF-38, RF-40, RF-51, RF-52, RF-60, RF-62, RF-67 | RN-06, RN-11, RN-18 a RN-22, RN-29, RN-30, RN-36 | Mestre | Essencial | Modelo e mecânicas dependentes |
| UC-09 | RF-09, RF-18, RF-24, RF-25, RF-26, RF-28, RF-30, RF-33, RF-35, RF-37, RF-38, RF-40, RF-41, RF-47, RF-50, RF-51, RF-52, RF-56, RF-60, RF-62, RF-64, RF-69, RF-70 | RN-03, RN-04, RN-07, RN-08, RN-11, RN-21, RN-22, RN-41 | Mestre/Jogador* | Essencial | Matriz proposta |
| UC-10 | RF-05, RF-06, RF-11 | RN-03, RN-04, RN-06, RN-09 | Mestre | Essencial | Cardinalidade pendente |
| UC-12 | RF-08, RF-16, RF-65 | RN-01, RN-04, RN-40, RN-41 | Mestre | Importante | Revisão |
| UC-13 | RF-07, RF-09, RF-13, RF-51, RF-52, RF-67 | RN-05, RN-11, RN-19, RN-20, RN-29, RN-37, RN-41 | Mestre | Essencial | Modelo NPC pendente |
| UC-15 | RF-14 | RN-06, RN-38, RN-41 | Mestre | Importante | Política de cópia pendente |
| UC-16 | RF-15 | RN-04, RN-40, RN-41 | Mestre | Importante | Estado proposto |
| UC-18 | RF-10 | RN-06, RN-39, RN-41 | Mestre | Essencial | Retenção pendente |
| UC-19 | RF-69 | RN-04, RN-10, RN-41 | Mestre | Essencial | Revisão |
| UC-21 | RF-06, RF-71 | RN-01, RN-03, RN-41 | Jogador | Essencial | Vínculo proposto |
| UC-22 | RF-08, RF-38, RF-40, RF-52, RF-65, RF-67, RF-71 | RN-01, RN-03, RN-04, RN-05, RN-10, RN-21, RN-41 | Mestre/Jogador | Essencial | Revisão |
| UC-23 | RF-09, RF-18, RF-24 | RN-03, RN-07, RN-08, RN-41 | Mestre/Jogador* | Essencial | Matriz proposta |
| UC-24 | RF-09, RF-17 | RN-03, RN-08, RN-41 | Mestre/Jogador* | Essencial | Limite de arquivo pendente |
| UC-25 | RF-41 | RN-03, RN-08, RN-23, RN-24 | Mestre/Jogador* | Essencial | Política de máximo pendente |
| UC-26 | RF-51, RF-52, RF-64 | RN-03, RN-08, RN-29, RN-30, RN-37, RN-41 | Mestre/Jogador* | Essencial | Catálogo pendente |
| UC-27 | RF-60, RF-62 | RN-08, RN-30 | Mestre/Jogador* | Essencial | Regras monetárias na fonte RPG |
| UC-28 | RF-56 | RN-03, RN-08, RN-36 | Mestre/Jogador* | Essencial | Máximos documentados |
| UC-29 | RF-47 | RN-03, RN-08, RN-27, RN-28, RN-41 | Mestre/Jogador* | Essencial | Conteúdo de condições pendente |

\* Operação do jogador depende da aprovação da matriz no README. Requisitos não funcionais são critérios transversais; estratégia em [Plano de testes](plano-de-testes.md).

### Correspondência dos casos de uso anteriores

| Casos anteriores | Consolidado |
|---|---|
| UC-01, UC-02 | UC-01 |
| UC-03 | UC-03 |
| UC-04, UC-05 | UC-04 |
| UC-06, UC-07, UC-08 | UC-06 |
| UC-09 | UC-09 |
| UC-10, UC-11 | UC-10 |
| UC-12, UC-20 | UC-12 |
| UC-13, UC-14 | UC-13 |
| UC-15 | UC-15 |
| UC-16, UC-17 | UC-16 |
| UC-18 | UC-18 |
| UC-19 | UC-19 |
| UC-21 | UC-21 |
| UC-22 | UC-22 |
| UC-23, UC-30 | UC-23 |
| UC-24 | UC-24 |
| UC-25 | UC-25 |
| UC-26 | UC-26 |
| UC-27 | UC-27 |
| UC-28 | UC-28 |
| UC-29 | UC-29 |

RF-77 a RF-80 são funcionalidades futuras sem fluxo detalhado no MVP. Catálogos, valores, habilidades e fórmulas pendentes não bloqueiam a modelagem estrutural de toda a aplicação; bloqueiam somente fluxos/validações que dependem deles.
