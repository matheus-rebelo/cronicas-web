# Casos de uso

## Objetivo e convenções

Este documento descreve interações de usuários com a aplicação, sem definir implementação. IDs RF, RNF e RN referem-se exclusivamente aos catálogos do [`README.md`](../README.md). Permissões e decisões descritas como propostas continuam **pendentes de aprovação**. Quando a conclusão depender de regra, catálogo ou fórmula não documentada em [`regras-do-rpg.md`](regras-do-rpg.md), o caso permanece bloqueado para essa parte; não se presume resultado.

## Atores

- **Mestre (principal):** administra usuários, cria e gerencia personagens e fichas, vínculos e informações privadas. O modelo de um único mestre e o convite privado são propostas pendentes.
- **Jogador (principal):** consulta e atualiza apenas os campos autorizados dos personagens vinculados à própria conta; essa matriz ainda depende de aprovação.
- **Serviço de e-mail (secundário):** entrega convite ou mensagem de recuperação quando integrado ao fluxo. Participação e provedor dependem de aprovação/configuração.
- **Serviço de autenticação/persistência (secundário):** valida credenciais e confirma operações; é ator externo conceitual, sem pressupor tecnologia ou protocolo.

## Diagramas de visão geral

Os flowcharts abaixo são visões de funcionalidades e não diagramas UML formais de casos de uso.

### Funcionalidades do mestre

```mermaid
flowchart TD
  M[Mestre autenticado] --> U[Gerenciar acesso de jogadores]
  M --> L[Consultar, pesquisar e filtrar bibliotecas]
  M --> C[Criar, editar, validar e salvar fichas]
  M --> V[Vincular e desvincular personagens]
  M --> N[Gerenciar NPCs completos ou simplificados]
  M --> A[Duplicar, arquivar, restaurar ou excluir]
  M --> P[Gerenciar anotações privadas]
  M --> R[Atualizar recursos, inventário e condições]
```

### Funcionalidades do jogador

```mermaid
flowchart TD
  J[Jogador autenticado] --> B[Consultar personagens vinculados]
  B --> F[Visualizar ficha autorizada]
  F --> I[Editar informações narrativas autorizadas]
  F --> T[Gerenciar retrato]
  F --> R[Atualizar PV, PE e PM]
  F --> E[Gerenciar inventário, moedas e durabilidade]
  F --> C[Gerenciar condições e anotações pessoais]
  J -. sem acesso .-> X[NPCs e anotações privadas do mestre]
```

### Criação e conclusão de personagem

```mermaid
flowchart TD
  A[Mestre inicia criação] --> B[Seleciona tipo e modelo]
  B --> C[Preenche ficha completa conforme regras documentadas]
  B --> D[Preenche ficha simplificada de NPC, se proposta aprovada]
  C --> E{Salvar rascunho?}
  D --> E
  E -->|Sim| F[Persistir incompleta e indicar confirmação]
  E -->|Não| G[Validar campos e regras disponíveis]
  F --> G
  G -->|Válida| H[Concluir e marcar ativa]
  G -->|Inválida/pendência| I[Informar erros ou regra não definida; manter sem conclusão]
```

### Vinculação de personagem a jogador

```mermaid
flowchart TD
  A[Mestre seleciona personagem elegível] --> B[Seleciona conta de jogador]
  B --> C{PJ já vinculado a outra conta?}
  C -->|Sim| D[Não substituir vínculo sem ação explícita de desvincular]
  C -->|Não| E[Confirmar vínculo]
  E --> F[Persistir vínculo]
  F --> G[Disponibilizar ao jogador autorizado]
```

### Atualização de recursos

```mermaid
sequenceDiagram
  actor U as Mestre/Jogador autorizado
  participant A as Aplicação
  participant P as Serviço de persistência
  U->>A: Informa valor atual de PV, PE ou PM
  A->>A: Verifica acesso, autorização e limites
  alt valor inválido ou sem autorização
    A-->>U: Rejeita e informa erro
  else valor válido
    A->>P: Solicita persistência
    alt serviço confirma
      P-->>A: Confirma gravação
      A->>A: Atualiza estado de Moral se aplicável
      A-->>U: Apresenta valor salvo
    else falha
      P-->>A: Falha
      A-->>U: Informa que não foi salvo
    end
  end
```

## Especificações

### UC-01 — Autenticar-se

- **Objetivo:** iniciar sessão de usuário autorizado.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de autenticação.
- **RF:** RF-01, RF-03, RF-06. **RNF:** RNF-04, RNF-05, RNF-07, RNF-22. **RN:** RN-01, RN-02, RN-09.
- **Precondições:** conta existente e habilitada; método de acesso definido.
- **Gatilho:** usuário solicita acesso e envia credenciais.
- **Fluxo principal:** 1. Sistema apresenta autenticação. 2. Usuário informa credenciais. 3. Sistema valida credenciais e estado da conta. 4. Sistema identifica papel e permissões. 5. Sistema inicia sessão e apresenta área autorizada.
- **Alternativos:** A1. Usuário cancela antes de enviar; sessão não é iniciada. A2. Usuário com convite ainda não aceito segue UC-04 para estabelecer senha, se essa proposta for aprovada.
- **Exceções:** E1. Credenciais inválidas/conta indisponível: negar acesso sem revelar informação sensível. E2. Serviço indisponível: informar falha sem afirmar autenticação.
- **Pós-condição de sucesso:** sessão autenticada conforme papel. **Falha:** sessão não iniciada.
- **Aceitação:** somente conta válida e habilitada entra; papel não pode ser autoelevado; erros não revelam segredos.

### UC-02 — Encerrar sessão

- **Objetivo:** encerrar a sessão atual.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de autenticação.
- **RF:** RF-02. **RNF:** RNF-04, RNF-07. **RN:** RN-01.
- **Precondições:** sessão ativa.
- **Gatilho:** usuário seleciona encerramento.
- **Fluxo principal:** 1. Usuário solicita sair. 2. Sistema solicita encerramento ao serviço. 3. Serviço confirma. 4. Sistema remove acesso à área autenticada e apresenta estado encerrado.
- **Alternativos:** A1. Usuário cancela antes da confirmação; sessão permanece ativa.
- **Exceções:** E1. Serviço falha: sistema não declara sessão encerrada e informa a falha.
- **Pós-condição de sucesso:** sessão encerrada. **Falha:** estado informado não contradiz confirmação do serviço.
- **Aceitação:** conteúdo privado deixa de ser acessível pela sessão encerrada; falha é comunicada.

### UC-03 — Recuperar senha

- **Objetivo:** permitir que usuário elegível recupere acesso.
- **Ator principal:** Mestre ou Jogador. **Secundários:** serviço de autenticação e serviço de e-mail.
- **RF:** RF-04, RF-01. **RNF:** RNF-04, RNF-07, RNF-22. **RN:** RN-01, RN-09.
- **Precondições:** usuário informa endereço associado a conta; mecanismo de recuperação disponível.
- **Gatilho:** usuário solicita recuperação.
- **Fluxo principal:** 1. Usuário informa e-mail. 2. Sistema solicita recuperação ao serviço. 3. Serviço envia instrução segura quando elegível. 4. Usuário segue instrução e define senha conforme validação do serviço. 5. Sistema informa resultado sem expor credenciais.
- **Alternativos:** A1. Usuário desiste; nenhum pedido é confirmado. A2. Solicitação para endereço não elegível recebe resposta que não permite enumerar contas.
- **Exceções:** E1. E-mail/serviço indisponível: informar falha de solicitação.
- **Pós-condição de sucesso:** serviço confirma processo de recuperação; **falha:** senha não é declarada alterada.
- **Aceitação:** fluxo não revela existência de contas nem expõe tokens; serviço confirma as etapas.

### UC-04 — Convidar jogador

- **Objetivo:** propor acesso de jogador por convite privado.
- **Ator principal:** Mestre. **Secundários:** serviço de autenticação e serviço de e-mail.
- **RF:** RF-05, RF-06, RF-03, RF-01. **RNF:** RNF-04 a RNF-08, RNF-22. **RN:** RN-01, RN-02, RN-09.
- **Precondições:** mestre autenticado e autorizado; convite privado aprovado; endereço informado.
- **Gatilho:** mestre escolhe convidar e informa e-mail.
- **Fluxo principal:** 1. Mestre inicia convite. 2. Sistema valida autorização e dados. 3. Sistema solicita criação/envio ao serviço. 4. Serviço confirma envio. 5. Sistema informa convite enviado.
- **Alternativos:** A1. Mestre cancela antes do envio. A2. Destinatário aceita convite e define senha conforme fluxo do serviço; detalhes de validade/reenvio permanecem pendentes.
- **Exceções:** E1. E-mail inválido, convite duplicado ou serviço falha: não declarar enviado e informar resultado apropriado.
- **Pós-condição de sucesso:** convite solicitado e confirmado pelo serviço. **Falha:** sem convite declarado como enviado.
- **Aceitação:** jogador não pode convidar a si mesmo nem criar papel administrativo; entrega só é afirmada após confirmação.

### UC-05 — Gerenciar acesso de jogador

- **Objetivo:** consultar/administrar estado de acesso de jogador e revogá-lo sem excluir suas fichas.
- **Ator principal:** Mestre. **Secundário:** serviço de autenticação.
- **RF:** RF-05, RF-06. **RNF:** RNF-04 a RNF-08, RNF-22. **RN:** RN-01, RN-02, RN-03, RN-04, RN-09.
- **Precondições:** mestre autenticado; jogador identificável.
- **Gatilho:** mestre abre gerenciamento e seleciona conta/ação.
- **Fluxo principal:** 1. Sistema lista contas administráveis. 2. Mestre seleciona jogador. 3. Sistema apresenta estado de acesso. 4. Mestre solicita alteração/revogação. 5. Sistema valida autorização e confirma a ação. 6. Serviço persiste e confirma. 7. Sistema mostra novo estado.
- **Alternativos:** A1. Mestre cancela; estado não muda. A2. Mestre reabilita conta, se permitido pela política aprovada.
- **Exceções:** E1. Conta não encontrada ou sem autorização. E2. Falha do serviço; acesso não é apresentado como alterado.
- **Pós-condição de sucesso:** acesso atualizado; revogação não exclui fichas. **Falha:** estado anterior mantido/indicado.
- **Aceitação:** jogador não administra permissões; revogar bloqueia acesso conforme política sem apagar ficha; ação confirmada pelo serviço.

### UC-06 — Criar personagem

- **Objetivo:** iniciar uma ficha de PJ ou NPC com modelo permitido.
- **Ator principal:** Mestre.
- **RF:** RF-07, RF-13, RF-17 a RF-40, RF-51 a RF-64, RF-68. **RNF:** RNF-08, RNF-10 a RNF-12, RNF-17. **RN:** RN-06, RN-11 a RN-20, RN-21, RN-22, RN-29, RN-32 a RN-37.
- **Precondições:** mestre autenticado/autorizado; conteúdo mecânico necessário definido para campos da ficha completa.
- **Gatilho:** mestre solicita nova ficha.
- **Fluxo principal:** 1. Sistema apresenta tipos/modelos disponíveis. 2. Mestre escolhe tipo (PJ/NPC) e modelo válido. 3. Sistema apresenta campos aplicáveis. 4. Mestre preenche dados e seleções. 5. Sistema valida regras conhecidas e informa pendências. 6. Mestre escolhe salvar rascunho (UC-07) ou prosseguir à conclusão (UC-08).
- **Alternativos:** A1. NPC escolhe ficha simplificada, se proposta aprovada; campos livres/manuais ficam limitados ao modelo aprovado. A2. Mestre cancela sem persistir.
- **Exceções:** E1. Combinação tipo/modelo não permitida. E2. Regra ou catálogo necessário não definido: não inferir nem concluir por esse critério.
- **Pós-condição de sucesso:** ficha iniciada e, se solicitado, persistida. **Falha:** sem ficha declarada salva.
- **Aceitação:** PJ usa completa; NPC simplificada somente se aprovada; criação completa respeita regras documentadas; sem mecânicas inventadas.

### UC-07 — Salvar ficha em rascunho

- **Objetivo:** preservar manualmente ficha incompleta durante criação.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-12, RF-07. **RNF:** RNF-08, RNF-09, RNF-22. **RN:** RN-18, RN-20, RN-41.
- **Precondições:** mestre autorizado e ficha em elaboração.
- **Gatilho:** mestre aciona salvar rascunho.
- **Fluxo principal:** 1. Sistema coleta conteúdo editado. 2. Valida integridade mínima sem exigir ficha concluída. 3. Envia persistência. 4. Aguarda confirmação. 5. Marca rascunho salvo e informa estado.
- **Alternativos:** A1. Mestre continua editando após confirmação. A2. Mestre cancela salvamento; conteúdo não é anunciado como persistido.
- **Exceções:** E1. Dados inválidos para armazenamento: indicar campos. E2. Serviço falha: preservar edição local quando possível, mas indicar não salva.
- **Pós-condição de sucesso:** rascunho persistido incompleto. **Falha:** não confirmado como salvo.
- **Aceitação:** incompletude permitida; feedback só após confirmação; falha visível.

### UC-08 — Concluir criação de personagem

- **Objetivo:** validar e tornar ativa uma ficha completa.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-13, RF-07, RF-38, RF-39, RF-63. **RNF:** RNF-08, RNF-09, RNF-12, RNF-17, RNF-22. **RN:** RN-11 a RN-22, RN-30 a RN-36.
- **Precondições:** ficha em rascunho/em elaboração; campos e regras obrigatórias definidos; mestre autorizado.
- **Gatilho:** mestre solicita conclusão.
- **Fluxo principal:** 1. Sistema valida campos obrigatórios e regras documentadas do modelo. 2. Sistema calcula características derivadas cujas fórmulas estão definidas. 3. Sistema apresenta inconsistências/resultado para revisão. 4. Mestre confirma. 5. Sistema persiste conclusão. 6. Após confirmação, marca ficha ativa e informa sucesso.
- **Alternativos:** A1. Mestre retorna à edição. A2. Ficha simplificada de NPC não exige campos completos de PJ se proposta aprovada; validações seguem perfil aprovado.
- **Exceções:** E1. Validação falha: não concluir. E2. Fórmula/conteúdo necessário pendente: não inventar resultado. E3. Persistência falha: não indicar ativa.
- **Pós-condição de sucesso:** ficha válida persistida e ativa. **Falha:** permanece não concluída/estado anterior.
- **Aceitação:** todas as validações aplicáveis passam; fórmulas somente documentadas; confirmação de estado depende do serviço.

### UC-09 — Editar personagem

- **Objetivo:** alterar campos de ficha conforme papel, estado e permissões.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-09, RF-13, RF-18 a RF-40, RF-51 a RF-64, RF-70, RF-74. **RNF:** RNF-05, RNF-08, RNF-09, RNF-12, RNF-22. **RN:** RN-03, RN-04, RN-07, RN-08, RN-11 a RN-22, RN-41 a RN-44.
- **Precondições:** mestre autenticado e autorizado; ficha acessível; estado permite edição.
- **Gatilho:** mestre seleciona editar.
- **Fluxo principal:** 1. Sistema apresenta campos editáveis. 2. Mestre altera campos. 3. Sistema valida autorização e regras aplicáveis. 4. Sistema recalcula derivados documentados. 5. Sistema solicita persistência. 6. Após confirmação, apresenta alterações salvas.
- **Alternativos:** A1. Mestre cancela alterações; valores persistidos não mudam. A2. Mudança de máximo de recurso aplica regra proposta de preservação, somente após aprovação.
- **Exceções:** E1. Campo inválido/regra pendente: rejeitar alteração afetada. E2. Sem autorização ou falha de persistência: informar e não declarar salvo.
- **Pós-condição de sucesso:** mudanças autorizadas persistidas. **Falha:** valores não são apresentados como persistidos.
- **Aceitação:** controle de autorização por campo; derivados não editados diretamente em ficha completa; erro de serviço explícito.

### UC-10 — Vincular personagem a jogador

- **Objetivo:** associar PJ a uma conta de jogador.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-11, RF-05, RF-06. **RNF:** RNF-05, RNF-06, RNF-08, RNF-22. **RN:** RN-03, RN-04, RN-06, RN-09.
- **Precondições:** mestre autorizado; PJ elegível; conta de jogador disponível.
- **Gatilho:** mestre escolhe vincular.
- **Fluxo principal:** 1. Sistema apresenta PJ e contas elegíveis. 2. Mestre seleciona conta. 3. Sistema verifica autorização e vínculo atual. 4. Mestre confirma. 5. Sistema persiste e aguarda confirmação. 6. Sistema apresenta vínculo confirmado.
- **Alternativos:** A1. Mestre cancela sem mudança. A2. PJ já vinculado à mesma conta; sistema informa estado sem duplicar vínculo.
- **Exceções:** E1. PJ vinculado a outra conta; não substituir sem desvinculação explícita, conforme proposta. E2. Serviço falha; vínculo não confirmado.
- **Pós-condição de sucesso:** PJ vinculado a uma conta. **Falha:** vínculo anterior preservado.
- **Aceitação:** somente mestre opera; jogador passa a ver apenas após confirmação e autorização; vínculo único depende de aprovação.

### UC-11 — Desvincular personagem

- **Objetivo:** remover o vínculo de PJ e conta sem excluir ficha.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-11, RF-05, RF-06. **RNF:** RNF-05, RNF-06, RNF-09, RNF-22. **RN:** RN-03, RN-04, RN-06, RN-09.
- **Precondições:** mestre autorizado; vínculo existente.
- **Gatilho:** mestre solicita desvinculação.
- **Fluxo principal:** 1. Sistema apresenta vínculo atual. 2. Mestre solicita desvincular. 3. Sistema pede confirmação. 4. Mestre confirma. 5. Sistema persiste remoção do vínculo. 6. Após confirmação, remove acesso do jogador à ficha e informa sucesso.
- **Alternativos:** A1. Mestre cancela; vínculo permanece.
- **Exceções:** E1. Vínculo mudou/não existe; informar estado atualizado. E2. Persistência falha; não declarar desvinculado.
- **Pós-condição de sucesso:** ficha preservada, vínculo removido. **Falha:** estado anterior mantido/indicado.
- **Aceitação:** não exclui ficha; jogador perde acesso somente após confirmação; mestre é o único operador.

### UC-12 — Consultar biblioteca de personagens

- **Objetivo:** consultar fichas de personagens administradas pelo mestre.
- **Ator principal:** Mestre.
- **RF:** RF-66, RF-08, RF-15. **RNF:** RNF-04 a RNF-06, RNF-13, RNF-22. **RN:** RN-01, RN-04, RN-40, RN-41.
- **Precondições:** mestre autenticado.
- **Gatilho:** mestre abre biblioteca.
- **Fluxo principal:** 1. Sistema valida papel. 2. Sistema recupera fichas autorizadas. 3. Sistema apresenta listagem e estado administrativo. 4. Mestre seleciona ficha para UC-22.
- **Alternativos:** A1. Nenhuma ficha encontrada; apresentar estado vazio sem expor dados alheios.
- **Exceções:** E1. Sem autorização ou recuperação falha; negar/relatar falha sem expor conteúdo.
- **Pós-condição de sucesso:** biblioteca autorizada apresentada. **Falha:** conteúdo privado não exibido.
- **Aceitação:** mestre vê seu escopo autorizado; arquivados distinguíveis; jogador não usa este caso.

### UC-13 — Criar NPC

- **Objetivo:** criar NPC privado com ficha completa ou simplificada.
- **Ator principal:** Mestre.
- **RF:** RF-68, RF-67, RF-07, RF-13, RF-18 a RF-64. **RNF:** RNF-05, RNF-06, RNF-08, RNF-10, RNF-12, RNF-17. **RN:** RN-05, RN-11, RN-18 a RN-22, RN-29, RN-37, RN-41 a RN-44.
- **Precondições:** mestre autenticado; modelo desejado e proposta de ficha simplificada aprovados para uso.
- **Gatilho:** mestre inicia novo NPC.
- **Fluxo principal:** 1. Sistema identifica tipo NPC. 2. Mestre seleciona modelo. 3. Sistema apresenta campos aplicáveis. 4. Mestre preenche conteúdos. 5. Sistema valida apenas regras/campos aplicáveis e sinaliza pendências. 6. Mestre salva rascunho (UC-07) ou conclui (UC-08). 7. Sistema mantém NPC privado.
- **Alternativos:** A1. Ficha completa segue regras documentadas aplicáveis. A2. Ficha simplificada admite seleção livre e valores secundários manuais somente conforme proposta aprovada.
- **Exceções:** E1. Jogador tenta criar/acessar; negar. E2. Regra necessária não definida; não completar por inferência. E3. Falha de persistência; não declarar criado.
- **Pós-condição de sucesso:** NPC persistido no modelo escolhido e privado. **Falha:** sem confirmação de criação.
- **Aceitação:** somente mestre; modelo simplificado apenas NPC; não altera sistema de regras; privado por padrão.

### UC-14 — Consultar biblioteca de NPCs

- **Objetivo:** localizar e abrir NPCs privados.
- **Ator principal:** Mestre.
- **RF:** RF-67, RF-68, RF-08. **RNF:** RNF-04 a RNF-06, RNF-22. **RN:** RN-05, RN-41.
- **Precondições:** mestre autenticado.
- **Gatilho:** mestre abre biblioteca de NPCs.
- **Fluxo principal:** 1. Sistema valida papel. 2. Recupera NPCs autorizados. 3. Apresenta lista e estado. 4. Mestre escolhe NPC. 5. Sistema apresenta ficha conforme modelo.
- **Alternativos:** A1. Lista vazia; indicar ausência de NPCs.
- **Exceções:** E1. Jogador solicita; negar sem revelar existência. E2. Falha na consulta; informar sem mostrar conteúdo parcial como completo.
- **Pós-condição de sucesso:** NPC autorizado consultado. **Falha:** dado privado não revelado.
- **Aceitação:** jogador não acessa NPCs privados; modelo da ficha é identificado.

### UC-15 — Duplicar personagem

- **Objetivo:** criar cópia independente de ficha existente.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-14. **RNF:** RNF-05, RNF-08, RNF-09, RNF-22. **RN:** RN-06, RN-38, RN-41.
- **Precondições:** mestre autenticado; ficha acessível e duplicável.
- **Gatilho:** mestre escolhe duplicar.
- **Fluxo principal:** 1. Sistema apresenta origem. 2. Mestre confirma duplicação e informa campos iniciais requeridos. 3. Sistema cria nova ficha sem identidade de vínculo inadvertida. 4. Sistema persiste. 5. Após confirmação, informa nova ficha como rascunho/estado proposto aplicável.
- **Alternativos:** A1. Mestre cancela; nenhuma cópia é criada.
- **Exceções:** E1. Origem inacessível. E2. Persistência falha; não afirmar cópia criada.
- **Pós-condição de sucesso:** cópia independente, sem compartilhamento de alterações com origem. **Falha:** origem intacta e sem cópia confirmada.
- **Aceitação:** apenas mestre; edição da cópia não altera original; regra de campos copiados a definir.

### UC-16 — Arquivar personagem

- **Objetivo:** retirar ficha de uso ativo sem apagá-la.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-15. **RNF:** RNF-05, RNF-09, RNF-22. **RN:** RN-04, RN-40, RN-41.
- **Precondições:** mestre autorizado; personagem não arquivado.
- **Gatilho:** mestre solicita arquivamento.
- **Fluxo principal:** 1. Sistema apresenta personagem e estado. 2. Mestre solicita arquivar. 3. Sistema pede confirmação. 4. Mestre confirma. 5. Sistema persiste estado arquivado. 6. Sistema confirma e separa da lista ativa.
- **Alternativos:** A1. Mestre cancela; estado permanece.
- **Exceções:** E1. Estado mudou/sem permissão. E2. Falha de persistência; não indicar arquivado.
- **Pós-condição de sucesso:** ficha preservada e arquivada. **Falha:** estado não apresentado como alterado.
- **Aceitação:** sem exclusão; estados administrativos não alteram condição ficcional ou Mortalidade; confirmação persistida.

### UC-17 — Restaurar personagem arquivado

- **Objetivo:** retornar personagem arquivado à disponibilidade ativa.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-15, RF-08. **RNF:** RNF-05, RNF-08, RNF-09, RNF-22. **RN:** RN-04, RN-40, RN-41.
- **Precondições:** mestre autenticado; ficha arquivada acessível.
- **Gatilho:** mestre seleciona restaurar.
- **Fluxo principal:** 1. Sistema apresenta ficha arquivada. 2. Mestre solicita restauração. 3. Sistema valida estado e autorização. 4. Mestre confirma. 5. Sistema persiste estado ativo. 6. Sistema informa confirmação.
- **Alternativos:** A1. Mestre cancela; estado arquivado permanece.
- **Exceções:** E1. Ficha não arquivada/inacessível. E2. Persistência falha; não mostrar ativa.
- **Pós-condição de sucesso:** ficha ativa e preservada. **Falha:** permanece arquivada.
- **Aceitação:** somente mestre; restauração não altera dados da ficha; confirmação depende de persistência.

### UC-18 — Excluir personagem

- **Objetivo:** solicitar exclusão de ficha mediante confirmação.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-10, RF-68. **RNF:** RNF-05, RNF-08, RNF-09, RNF-22. **RN:** RN-06, RN-39, RN-41.
- **Precondições:** mestre autorizado; ficha identificada.
- **Gatilho:** mestre seleciona excluir.
- **Fluxo principal:** 1. Sistema identifica ficha e consequências aplicáveis. 2. Solicita confirmação explícita. 3. Mestre confirma. 4. Sistema solicita exclusão conforme política aprovada. 5. Serviço confirma. 6. Sistema informa exclusão concluída.
- **Alternativos:** A1. Mestre cancela; ficha permanece.
- **Exceções:** E1. Sem permissão/ficha indisponível. E2. Serviço falha; não declarar exclusão. E3. Política de retenção/efeito sobre vínculo não definida; bloquear conclusão até decisão.
- **Pós-condição de sucesso:** exclusão confirmada conforme política. **Falha:** estado anterior comunicado, sem falso sucesso.
- **Aceitação:** confirmação necessária; só mestre; retenção e exclusão de mídia/vínculos dependem de decisão.

### UC-19 — Gerenciar anotações privadas

- **Objetivo:** criar, consultar, editar ou remover notas acessíveis somente ao mestre.
- **Ator principal:** Mestre. **Secundário:** serviço de persistência.
- **RF:** RF-69. **RNF:** RNF-05 a RNF-09, RNF-22. **RN:** RN-04, RN-10, RN-41.
- **Precondições:** mestre autenticado; ficha acessível.
- **Gatilho:** mestre abre área de anotações privadas ou solicita alteração.
- **Fluxo principal:** 1. Sistema valida papel. 2. Apresenta notas da ficha. 3. Mestre cria/edita/remove nota. 4. Sistema valida e persiste. 5. Após confirmação, apresenta estado salvo.
- **Alternativos:** A1. Mestre cancela edição. A2. Não há notas; sistema apresenta vazio.
- **Exceções:** E1. Jogador tenta acesso; negar inclusive em respostas de dados. E2. Persistência falha; nota não indicada como salva.
- **Pós-condição de sucesso:** nota privada persistida. **Falha:** conteúdo não é exposto nem declarado salvo.
- **Aceitação:** nenhum jogador recebe dados privados; falha é comunicada; autorização aplicada além da interface.

### UC-20 — Pesquisar e filtrar personagens

- **Objetivo:** localizar personagens na biblioteca autorizada.
- **Ator principal:** Mestre.
- **RF:** RF-16, RF-66, RF-67. **RNF:** RNF-04 a RNF-06, RNF-08, RNF-22. **RN:** RN-04, RN-05, RN-41.
- **Precondições:** mestre autenticado e biblioteca acessível.
- **Gatilho:** mestre insere termo ou seleciona filtros.
- **Fluxo principal:** 1. Sistema apresenta critérios disponíveis. 2. Mestre informa consulta. 3. Sistema valida filtros e pesquisa apenas escopo autorizado. 4. Sistema apresenta correspondências e estados. 5. Mestre seleciona resultado.
- **Alternativos:** A1. Nenhum resultado; informar sem revelar registros fora do escopo. A2. Mestre limpa filtros e retorna à lista.
- **Exceções:** E1. Critério inválido: apontar correção. E2. Consulta falha: informar erro sem resultados enganosos.
- **Pós-condição de sucesso:** resultados autorizados apresentados. **Falha:** nenhum dado alheio exposto.
- **Aceitação:** filtros não contornam autorização; resultados vazios e erros são claros.

### UC-21 — Consultar personagens vinculados

- **Objetivo:** listar personagens associados à conta do jogador.
- **Ator principal:** Jogador.
- **RF:** RF-72, RF-73. **RNF:** RNF-04 a RNF-06, RNF-13, RNF-22. **RN:** RN-01, RN-03, RN-41.
- **Precondições:** jogador autenticado; vínculos válidos.
- **Gatilho:** jogador abre painel/lista de personagens.
- **Fluxo principal:** 1. Sistema identifica jogador. 2. Recupera apenas personagens vinculados e acessíveis. 3. Apresenta lista e estados. 4. Jogador seleciona ficha (UC-22).
- **Alternativos:** A1. Nenhum personagem vinculado; apresentar estado vazio.
- **Exceções:** E1. Conta revogada: negar acesso. E2. Serviço falha: informar falha sem lista parcial como completa.
- **Pós-condição de sucesso:** lista do próprio jogador apresentada. **Falha:** nenhum personagem de terceiro revelado.
- **Aceitação:** isolamento por conta; múltiplos personagens são permitidos apenas conforme decisão proposta aprovada.

### UC-22 — Visualizar ficha

- **Objetivo:** consultar campos autorizados de ficha.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de persistência.
- **RF:** RF-08, RF-73, RF-75, RF-76, RF-18 a RF-64. **RNF:** RNF-04 a RNF-06, RNF-13, RNF-14, RNF-22. **RN:** RN-01, RN-03 a RN-05, RN-10, RN-21, RN-24, RN-41, RN-44.
- **Precondições:** usuário autenticado; acesso autorizado à ficha.
- **Gatilho:** usuário seleciona ficha.
- **Fluxo principal:** 1. Sistema valida acesso ao registro. 2. Recupera dados permitidos para o papel. 3. Calcula/apresenta derivados conforme regras documentadas. 4. Apresenta ficha e indica estado administrativo. 5. Usuário pode iniciar casos de atualização permitidos.
- **Alternativos:** A1. Campo/regra ainda não definido; sistema não inventa valor e sinaliza indisponibilidade pertinente. A2. Ficha arquivada é consultada pelo mestre conforme política aprovada.
- **Exceções:** E1. Sem acesso: negar sem revelar conteúdo. E2. Falha de consulta: informar erro.
- **Pós-condição de sucesso:** conteúdo autorizado exibido. **Falha:** dados privados não retornados.
- **Aceitação:** jogador acessa só vinculadas; notas privadas não aparecem; derivados não são editáveis diretamente em ficha completa.

### UC-23 — Atualizar informações narrativas

- **Objetivo:** editar informações narrativas autorizadas.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de persistência.
- **RF:** RF-09, RF-18 a RF-24, RF-74. **RNF:** RNF-05, RNF-06, RNF-08, RNF-09, RNF-22. **RN:** RN-03, RN-07, RN-08, RN-41.
- **Precondições:** usuário autenticado e ficha autorizada; campo permitido para papel.
- **Gatilho:** usuário altera um campo narrativo.
- **Fluxo principal:** 1. Sistema apresenta campos e autorização. 2. Usuário edita. 3. Sistema valida conteúdo e permissão. 4. Sistema persiste. 5. Após confirmação, indica salvo.
- **Alternativos:** A1. Jogador tenta nome/idade, propostos como leitura; sistema não permite edição. A2. Usuário cancela; valor anterior permanece.
- **Exceções:** E1. Sem acesso/campo não autorizado. E2. Conteúdo inválido ou serviço falha; alteração não é declarada salva.
- **Pós-condição de sucesso:** campo autorizado persistido. **Falha:** persistido anterior preservado/estado informado.
- **Aceitação:** matriz proposta aplicada apenas após aprovação; erros sem vazamento; confirmação do serviço necessária.

### UC-24 — Gerenciar retrato

- **Objetivo:** adicionar, substituir ou remover retrato autorizado.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de armazenamento/persistência.
- **RF:** RF-17, RF-74. **RNF:** RNF-05, RNF-06, RNF-08, RNF-09, RNF-23, RNF-22. **RN:** RN-03, RN-08, RN-41.
- **Precondições:** usuário autenticado, ficha acessível e autorização de retrato; limites de formato/tamanho definidos.
- **Gatilho:** usuário escolhe ação de retrato.
- **Fluxo principal:** 1. Usuário seleciona imagem/remoção. 2. Sistema verifica autorização e valida formato/tamanho conforme política. 3. Sistema solicita persistência/armazenamento. 4. Aguarda confirmação. 5. Atualiza retrato visível e informa sucesso.
- **Alternativos:** A1. Usuário cancela seleção; retrato atual permanece. A2. Substituição é cancelada antes de persistir.
- **Exceções:** E1. Tipo/tamanho inválido ou sem permissão. E2. Serviço falha; retrato não apresentado como alterado.
- **Pós-condição de sucesso:** retrato associado conforme confirmação. **Falha:** associação anterior não declarada substituída.
- **Aceitação:** valida formato/tamanho; acesso segue vínculo; limites concretos ainda dependem de DP-06.

### UC-25 — Atualizar recursos

- **Objetivo:** permitir atualizar valores atuais de Vitalidade, Essência e Moral.
- **Ator principal:** Mestre e Jogador. **Secundário:** serviço de persistência.
- **RF:** RF-41, RF-42, RF-43, RF-44, RF-74.
- **RNF:** RNF-05, RNF-06, RNF-08, RNF-09, RNF-17, RNF-22.
- **RN:** RN-03, RN-08, RN-23, RN-24.
- **Precondições:** usuário autenticado; acesso à ficha; autorização para alterar recurso.
- **Gatilho:** usuário seleciona controle de atualização.
- **Fluxo principal:** 1. Usuário acessa ficha. 2. Sistema apresenta valores atuais/máximos. 3. Usuário informa alteração. 4. Sistema valida novo valor. 5. Na ficha concluída, o sistema inicia salvamento automático da alteração válida. 6. Sistema aguarda confirmação da persistência. 7. Só então atualiza a apresentação como salva. 8. Se Moral, sistema recalcula estado correspondente conforme regra definida.
- **Alternativos:** A1. Usuário cancela. A2. Informa valor igual ao atual; sistema não altera ou confirma estado sem gravação conforme política de UX a definir.
- **Exceções:** E1. Valor abaixo de zero. E2. Valor acima do máximo. E3. Sem autorização. E4. Falha de persistência.
- **Pós-condição de sucesso:** valor atual persistido. **Falha:** não apresentado como salvo; mensagem adequada.
- **Aceitação:** valores fora de limites rejeitados; sem autorização rejeitada; valor válido persistido; estado de Moral atualizado; falha comunicada.

### UC-26 — Gerenciar inventário

- **Objetivo:** adicionar, remover, consultar ou atualizar itens do inventário.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de persistência.
- **RF:** RF-51 a RF-59, RF-64, RF-76. **RNF:** RNF-05, RNF-06, RNF-08, RNF-09, RNF-22. **RN:** RN-03, RN-08, RN-29, RN-30, RN-36, RN-37, RN-41.
- **Precondições:** usuário autorizado e ficha acessível; catálogo disponível para conteúdo padrão.
- **Gatilho:** usuário solicita alteração de item.
- **Fluxo principal:** 1. Sistema apresenta inventário. 2. Usuário seleciona ação e item. 3. Sistema valida quantidade, campos e autorização. 4. Na ficha concluída, inicia salvamento automático da alteração válida. 5. Aguarda confirmação. 6. Atualiza inventário e estado de salvamento.
- **Alternativos:** A1. Mestre registra item personalizado conforme RF-64. A2. Usuário cancela; inventário anterior permanece.
- **Exceções:** E1. Quantidade negativa ou durabilidade fora do limite. E2. Item/catalogo necessário indisponível. E3. Sem autorização ou falha de persistência.
- **Pós-condição de sucesso:** inventário atualizado e confirmado. **Falha:** não declarado salvo.
- **Aceitação:** valida quantidades/durabilidade; catálogo não é alterado por item personalizado; papel e vínculo respeitados.

### UC-27 — Gerenciar moedas

- **Objetivo:** consultar e alterar valores monetários do personagem.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de persistência.
- **RF:** RF-60, RF-61, RF-62, RF-63, RF-76. **RNF:** RNF-05, RNF-06, RNF-08, RNF-09, RNF-22. **RN:** RN-03, RN-08, RN-30 a RN-35.
- **Precondições:** usuário autorizado; ficha acessível; regras monetárias pertinentes definidas.
- **Gatilho:** usuário altera moedas ou orçamento de criação.
- **Fluxo principal:** 1. Sistema apresenta valores. 2. Usuário informa operação. 3. Sistema valida não negatividade e, em criação, orçamento aplicável. 4. Sistema calcula equivalência usando proporção documentada quando solicitada. 5. Na ficha concluída, inicia salvamento automático da alteração válida. 6. Após confirmação, apresenta valores salvos.
- **Alternativos:** A1. Usuário cancela. A2. Consulta equivalência sem alterar saldo, se suportada.
- **Exceções:** E1. Valor negativo. E2. Compra ultrapassa patrimônio disponível. E3. Regra de orçamento não aplicável/pendente. E4. Persistência falha.
- **Pós-condição de sucesso:** valores confirmados. **Falha:** saldo anterior permanece ou é apresentado como estado confirmado.
- **Aceitação:** conversão segue RN-31; dinheiro e patrimônio não são confundidos; não concluir compra acima do limite.

### UC-28 — Atualizar durabilidade

- **Objetivo:** alterar durabilidade atual de equipamento.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de persistência.
- **RF:** RF-54 a RF-56, RF-74. **RNF:** RNF-05, RNF-06, RNF-08, RNF-09, RNF-22. **RN:** RN-03, RN-08, RN-36.
- **Precondições:** equipamento associado à ficha; usuário autorizado.
- **Gatilho:** usuário altera durabilidade.
- **Fluxo principal:** 1. Sistema apresenta valor atual e máximo. 2. Usuário informa novo valor. 3. Sistema valida limites. 4. Na ficha concluída, inicia salvamento automático da alteração válida. 5. Após confirmação, apresenta valor atualizado como salvo.
- **Alternativos:** A1. Usuário cancela ou mantém valor atual.
- **Exceções:** E1. Valor negativo ou superior ao máximo. E2. Equipamento sem durabilidade máxima documentada. E3. Sem autorização/falha de serviço.
- **Pós-condição de sucesso:** valor persistido dentro dos limites. **Falha:** não confirmado.
- **Aceitação:** não ultrapassa máximo; se máximo não definido, não inferir; falha comunicada.

### UC-29 — Gerenciar condições

- **Objetivo:** adicionar, consultar, atualizar ou remover condições de ficha.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de persistência.
- **RF:** RF-47, RF-48, RF-49, RF-74. **RNF:** RNF-05, RNF-06, RNF-08, RNF-09, RNF-17, RNF-22. **RN:** RN-03, RN-08, RN-27, RN-28, RN-41.
- **Precondições:** usuário autorizado; condição/intensidade aplicável documentada.
- **Gatilho:** usuário solicita gerenciamento de condição.
- **Fluxo principal:** 1. Sistema apresenta condições existentes e opções documentadas. 2. Usuário adiciona, altera intensidade ou remove. 3. Sistema valida autorização e limites definidos. 4. Na ficha concluída, inicia salvamento automático da alteração válida. 5. Após confirmação, atualiza ficha e informa salvamento.
- **Alternativos:** A1. Usuário cancela. A2. Condição sem intensidade progressiva é registrada sem campo de nível, se assim definido no conteúdo aprovado.
- **Exceções:** E1. Condição/efeito/limite não documentado: não inventar. E2. Intensidade fora do limite. E3. Persistência falha.
- **Pós-condição de sucesso:** condição persistida sem automação de combate. **Falha:** estado não indicado como salvo.
- **Aceitação:** limites documentados respeitados; não automatiza efeitos fora do escopo; falhas de persistência visíveis.

### UC-30 — Gerenciar anotações pessoais

- **Objetivo:** criar, consultar, editar ou remover anotações pessoais da ficha.
- **Ator principal:** Mestre ou Jogador. **Secundário:** serviço de persistência.
- **RF:** RF-24, RF-74. **RNF:** RNF-05, RNF-06, RNF-08, RNF-09, RNF-22. **RN:** RN-03, RN-08, RN-10, RN-41.
- **Precondições:** usuário autenticado; ficha acessível; permissão para a anotação pessoal.
- **Gatilho:** usuário abre anotações pessoais ou solicita alteração.
- **Fluxo principal:** 1. Sistema apresenta anotações pessoais autorizadas. 2. Usuário cria/edita/remove. 3. Sistema valida permissão. 4. Sistema persiste. 5. Após confirmação, apresenta estado salvo.
- **Alternativos:** A1. Usuário cancela; conteúdo persistido não muda. A2. Lista vazia; sistema informa ausência.
- **Exceções:** E1. Sem acesso à ficha. E2. Confusão com anotação privada de mestre: manter áreas e autorizações separadas. E3. Persistência falha.
- **Pós-condição de sucesso:** anotação pessoal persistida. **Falha:** não declarada como salva.
- **Aceitação:** jogador acessa só anotações permitidas da própria ficha; anotações privadas do mestre nunca são expostas; falha visível.

## Matriz de rastreabilidade

Prioridades refletem prioridade dos RF relacionados no README (Essencial/Importante/Desejável); casos com dependência de decisão ou regra seguem **Proposto/revisão**, não estão aprovados para implementação.

| Caso de uso | Requisitos funcionais | Regras de negócio | Ator | Prioridade | Situação |
|---|---|---|---|---|---|
| UC-01 | RF-01, RF-03, RF-06 | RN-01, RN-02, RN-09 | Mestre/Jogador | Essencial | Revisão; fluxo de convite pendente |
| UC-02 | RF-02 | RN-01 | Mestre/Jogador | Essencial | Revisão |
| UC-03 | RF-01, RF-04 | RN-01, RN-09 | Mestre/Jogador | Essencial | Revisão; política do serviço pendente |
| UC-04 | RF-01, RF-03, RF-05, RF-06 | RN-01, RN-02, RN-09 | Mestre | Essencial | Proposta pendente |
| UC-05 | RF-05, RF-06 | RN-01 a RN-04, RN-09 | Mestre | Essencial | Proposta pendente |
| UC-06 | RF-07, RF-13, RF-17 a RF-40, RF-51 a RF-64, RF-68 | RN-06, RN-11 a RN-22, RN-29, RN-32 a RN-37 | Mestre | Essencial | Revisão; catálogo/fórmulas incompletos |
| UC-07 | RF-07, RF-12 | RN-18, RN-20, RN-41 | Mestre | Essencial | Revisão |
| UC-08 | RF-07, RF-13, RF-38, RF-39, RF-63 | RN-11 a RN-22, RN-30 a RN-36 | Mestre | Essencial | Bloqueado por regras pendentes |
| UC-09 | RF-09, RF-18 a RF-40, RF-51 a RF-64, RF-70, RF-74 | RN-03, RN-04, RN-07, RN-08, RN-11 a RN-22, RN-41 a RN-44 | Mestre | Essencial | Revisão; permissões propostas |
| UC-10 | RF-05, RF-06, RF-11 | RN-03, RN-04, RN-06, RN-09 | Mestre | Essencial | Proposta pendente |
| UC-11 | RF-05, RF-06, RF-11 | RN-03, RN-04, RN-06, RN-09 | Mestre | Essencial | Proposta pendente |
| UC-12 | RF-08, RF-15, RF-65, RF-66 | RN-01, RN-04, RN-40, RN-41 | Mestre | Essencial | Revisão |
| UC-13 | RF-07, RF-13, RF-18 a RF-64, RF-67, RF-68 | RN-05, RN-11, RN-18 a RN-22, RN-29, RN-37, RN-41 a RN-44 | Mestre | Essencial | Proposta NPC simplificado pendente |
| UC-14 | RF-08, RF-67, RF-68 | RN-05, RN-41 | Mestre | Essencial | Revisão |
| UC-15 | RF-14 | RN-06, RN-38, RN-41 | Mestre | Importante | Revisão; campos copiados pendentes |
| UC-16 | RF-15 | RN-04, RN-40, RN-41 | Mestre | Importante | Proposta de estado pendente |
| UC-17 | RF-08, RF-15 | RN-04, RN-40, RN-41 | Mestre | Importante | Proposta de estado pendente |
| UC-18 | RF-10, RF-68 | RN-06, RN-39, RN-41 | Mestre | Essencial | Revisão; retenção pendente |
| UC-19 | RF-69 | RN-04, RN-10, RN-41 | Mestre | Essencial | Revisão |
| UC-20 | RF-16, RF-66, RF-67 | RN-04, RN-05, RN-41 | Mestre | Importante | Revisão; critérios de busca pendentes |
| UC-21 | RF-71, RF-72, RF-73 | RN-01, RN-03, RN-41 | Jogador | Essencial | Proposta vínculo pendente |
| UC-22 | RF-08, RF-18 a RF-64, RF-73, RF-75, RF-76 | RN-01, RN-03 a RN-05, RN-10, RN-21, RN-24, RN-41, RN-44 | Mestre/Jogador | Essencial | Revisão |
| UC-23 | RF-09, RF-18 a RF-24, RF-74 | RN-03, RN-07, RN-08, RN-41 | Mestre/Jogador | Essencial | Proposta de campos pendente |
| UC-24 | RF-17, RF-74 | RN-03, RN-08, RN-41 | Mestre/Jogador | Essencial | Revisão; limites de upload pendentes |
| UC-25 | RF-41 a RF-44, RF-74 | RN-03, RN-08, RN-23, RN-24 | Mestre/Jogador | Essencial | Revisão; permissões propostas |
| UC-26 | RF-51 a RF-59, RF-64, RF-76 | RN-03, RN-08, RN-29, RN-30, RN-36, RN-37, RN-41 | Mestre/Jogador | Essencial | Revisão; catálogo pendente |
| UC-27 | RF-60 a RF-63, RF-76 | RN-03, RN-08, RN-30 a RN-35 | Mestre/Jogador | Essencial | Revisão |
| UC-28 | RF-54 a RF-56, RF-74 | RN-03, RN-08, RN-36 | Mestre/Jogador | Essencial | Revisão |
| UC-29 | RF-47 a RF-49, RF-74 | RN-03, RN-08, RN-27, RN-28, RN-41 | Mestre/Jogador | Essencial | Bloqueado por conteúdo de condições pendente |
| UC-30 | RF-24, RF-74 | RN-03, RN-08, RN-10, RN-41 | Mestre/Jogador | Importante | Revisão; distinção de notas pendente |

### Cobertura e lacunas

- **RF sem caso dedicado (cobertos em fluxos mais amplos):** RF-30, RF-31, RF-32, RF-33, RF-34, RF-35, RF-36, RF-45, RF-46 e RF-50. Estão cobertos, respectivamente, nos fluxos de criação/edição (UC-06/08/09), visualização (UC-22) e inventário/condições (UC-26/29), sem especificação individual por requisito. RF-77, RF-78, RF-79 e RF-80 são futuros e não possuem caso de uso detalhado nesta etapa. RF-02 está coberto no UC-02.
- **RNF transversais:** RNF-01, RNF-02, RNF-03, RNF-10, RNF-11, RNF-13 a RNF-21 e RNF-24 não têm caso de uso individual; devem ser critérios transversais de design, arquitetura, teste e operação. RNF-18/20/24 especialmente dependem de implantação.
- **RN sem cobertura individual:** RN-12 a RN-19, RN-25, RN-26, RN-28, RN-31 a RN-35, RN-37, RN-42 e RN-43 aparecem em casos agrupados ou dependem de catálogo/testes. Verificar rastreabilidade item a item durante revisão; nenhuma mecânica pendente é presumida.

## Propostas de novos requisitos para aprovação

Não foram atribuídos IDs formais; usar IDs RF existentes sem renumerar. As propostas RF-P01 a RF-P08 constam no README: convite sem cadastro público; revogação preservando dados; estados e restauração; modelo simplificado de NPC; autosave e estado de persistência; ajuste de recurso máximo; bloqueio de edição de derivados; cardinalidade de vínculo. A especificação de casos UC-04/05, UC-13, UC-16/17, UC-25/26/29 e fluxos de vínculo depende da aprovação dessas propostas.

## Dependências que bloqueiam decisões técnicas

Antes de arquitetura detalhada/modelagem: aprovar matriz e convites; definir retenção/exclusão e revogação; aprovar cardinalidades e lifecycle; distinguir PJ/NPC e modelos; aprovar política de salvamento concorrente/offline; definir campos e propriedades de fichas completas/simplificadas; resolver fórmulas, catálogos e conteúdos mecânicos usados em validação/cálculo. Ver [Planejamento](planejamento.md), [Backlog](backlog.md) e [Regras do RPG](regras-do-rpg.md).
