# Design e interface

Este documento concentra diretrizes visuais e os fluxos de navegação essenciais. Requisitos e a matriz central de permissões estão no [README](../README.md); fórmulas/mecânicas, em [Regras do RPG](regras-do-rpg.md). Os fluxos resumem comportamento, sem especificar CRUD individual ou substituir aprovação pendente.

## Identidade visual

Direção preliminar: fantasia medieval minimalista, com referências aristocráticas/heráldicas usadas com moderação, predominância de tons escuros e uma interface contemporânea cuja prioridade é legibilidade. Destacar identidade/retrato sem prejudicar a consulta rápida de informações mecânicas.

Paleta exata, tipografia, ícones, ornamentos, componentes e tokens visuais ainda não foram definidos. A identidade final depende de **DP-08**, não de escolha implícita durante implementação.

## Estrutura de telas

Estrutura conceitual, sem wireframes ou componentes aprovados:

- **Acesso:** autenticação, recuperação de acesso e convite conforme política aprovada.
- **Área do mestre:** painel; usuários/acessos; biblioteca pesquisável; ficha; biblioteca privada de NPCs; anotações privadas.
- **Área do jogador:** lista das fichas vinculadas; visualização e edição somente dos campos autorizados.
- **Ficha:** identidade e narrativa; características; derivados; recursos/condições; equipamentos/inventário; anotações pessoais. A organização exata e diferenças entre modelos de ficha dependem de aprovação.

## Fluxos essenciais

### Acesso

Usuário informa credenciais → sistema valida conta e papel → abre área autorizada. Encerrar sessão remove acesso autenticado. Recuperação usa o serviço de autenticação e não deve revelar existência de conta. Cadastro público não é previsto; convite por e-mail pelo mestre e definição de senha pelo jogador são propostas ainda pendentes (README, DP-01/11).

### Mestre: criar e concluir ficha

Mestre abre criação → escolhe PJ/NPC e modelo disponível → preenche campos aplicáveis → pode salvar manualmente rascunho incompleto → ao concluir, sistema valida somente regras oficiais documentadas e apresenta pendências → mestre confirma → sistema só mostra conclusão após persistência confirmada.

Ficha completa é obrigatória para PJ. Ficha simplificada de NPC, entradas livres e valores derivados manuais são propostas (README, DP-03/14); não alteram nem substituem regras do RPG. Regras mecânicas ausentes bloqueiam somente validações/cálculos dependentes, não exigem abandonar o rascunho.

### Mestre: administrar fichas e vínculos

Biblioteca → pesquisar/filtrar → abrir ficha. Mestre pode vincular/desvincular personagem, duplicar ficha, arquivar/restaurar ou solicitar exclusão confirmada. Vínculo é uma operação distinta de exclusão; arquivamento preserva os dados; morte não deve provocar exclusão/arquivamento automaticamente (estado proposto, README DP-12/15/19/20). NPCs e notas do mestre permanecem privados.

### Jogador: consultar e atualizar

Jogador acessa a lista de fichas vinculadas à própria conta → abre ficha autorizada → consulta conteúdo → altera campos permitidos na matriz do README. A matriz é proposta integralmente; a interface não deve inferir permissões adicionais.

### Persistência de alterações

Alterações autorizadas de narrativa, retrato, recursos, inventário, moedas, durabilidade, condições e notas seguem validação e confirmação de persistência. A proposta prevê salvamento manual de rascunhos e autosave de recursos/condições/inventário em fichas concluídas (README DP-17). A tela deve distinguir pendente, confirmado e falha; nunca indicar como salvo antes da confirmação.

## Alternativas e restrições transversais

- Sem acesso, vínculo ou permissão: negar operação sem expor se existe uma ficha privada.
- Campo ou mecânica não documentados: não inventar valor ou comportamento; sinalizar pendência.
- Validação falha: manter ficha sem conclusão e identificar problema sem esconder rascunho confirmado.
- Persistência falha: informar falha e manter claro qual estado foi confirmado anteriormente.
- Exclusão requer confirmação; arquivar não exclui; transições administrativas não representam condições físicas, Mortalidade ou narrativa.
- Características derivadas de ficha completa são calculadas segundo fonte oficial e não editadas diretamente.
- Não incluir combate automatizado, rolagem de dados, mapas ou fluxos de campanha fora do escopo do README.

## Responsividade e acessibilidade

Atender ao RNF-02 (a partir de 360 px sem perda de funções essenciais), RNF-14 (teclado, foco visível, contraste e identificação adequada) e RNF-01 (controles compreensíveis e mensagens seguras). Layouts específicos e validação com usuários continuam pendentes.

## Decisões de interface pendentes

- **DP-08:** aprovar paleta, tipografia, identidade e tratamento visual final.
- Confirmar navegação, estados de carregamento/vazio/erro e layout de ficha após aprovação dos fluxos e da matriz de permissões.
- O limite e formatos de upload pertencem à decisão técnica DP-06 em [Arquitetura](arquitetura.md), não a um valor presumido de design.
