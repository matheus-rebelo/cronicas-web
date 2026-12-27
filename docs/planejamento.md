# Planejamento

## Objetivo e método

Planejar entregas incrementais com Kanban. GitHub Issues e GitHub Projects serão as referências operacionais após a criação das tarefas; este documento registra etapas, riscos e decisões ainda sem aprovação. A Definition of Done será definida com o fluxo operacional, sem duplicar critérios em cada documento.

## Incrementos

| # | Incremento | Estado/saída esperada |
|---|---|---|
| 1 | Documentação e planejamento | Especificação e casos de uso consolidados; aprovação do responsável ainda pendente. |
| 2 | Infraestrutura | Inicializar ferramentas/ambientes após aprovação; não iniciado. |
| 3 | Autenticação e persistência | Implementar acesso e armazenamento quando decisões bloqueadoras estiverem aprovadas; não iniciado. |
| 4 | Gerenciamento de fichas | Criar/validar e gerenciar fichas por incrementos, condicionado às regras necessárias; não iniciado. |
| 5 | Interfaces do mestre e jogador | Painéis e fluxos autorizados; não iniciado. |
| 6 | Testes e publicação | Verificar critérios e publicar; não iniciado. |

Ordem é proposta, sem datas, estimativas ou compromisso de release. Backlog candidato em [`backlog.md`](backlog.md); Issues/Projects tornam-se fonte de estado operacional quando configurados.

## Riscos principais

- Regras/catálogos incompletos podem impedir validação mecânica: implementar apenas o que estiver documentado, deixando dependências localizadas.
- Falhas de autorização ou privacidade podem expor fichas: definir matriz e testar isolamento antes de liberar acesso.
- Alterações de escopo: manter MVP e incrementos rastreáveis no backlog.
- Perda de dados: definir backup/restauração antes de produção.
- Requisitos operacionais/legais e limites de serviços ainda não estimados.

## Decisões pendentes

Este é o registro único das decisões pendentes. Nenhuma proposta abaixo está aprovada. Impactos indicam o estágio/parte afetada, não um bloqueio geral da arquitetura.

| ID | Decisão a aprovar | Categoria de bloqueio | Impacto / recomendação |
|---|---|---|---|
| DP-01 | Procedimento para criar contas e convidar jogadores. | Arquitetura | Bloqueia fluxo de identidade/invite; aprovar convite privado proposto ou definir alternativa. |
| DP-02 | Permissões exatas de edição do jogador. | Arquitetura | Bloqueia política de autorização; matriz no README é proposta, aplicar negação por padrão até aprovação. |
| DP-03 | Ficha simplificada de NPC, campos livres e características manuais. | Funcionalidade específica/modelagem | Aprovar tipo/modelo e limites; não tratar como mudança de mecânica. |
| DP-04 | Comportamento de PV/PE/PM atuais quando máximo muda. | Funcionalidade específica | Aprovar `min(valorAtualAnterior, valorMaximoNovo)` e ausência de recuperação automática ou definir alternativa. |
| DP-05 | Regras/catálogos pendentes exigidos por fluxos de ficha completa. | Funcionalidade específica; pode ser adiada | Dono do sistema valida; não bloqueia entidades/arquitetura que independem desses valores. |
| DP-06 | Formatos e limites de retratos. | Funcionalidade específica | Necessário antes do upload; não bloqueia arquitetura geral. |
| DP-07 | Backup e restauração. | Implantação | Bloqueia política operacional de produção, não fluxos de fichas. |
| DP-08 | Identidade visual final. | Interface | Bloqueia aprovação visual, não arquitetura/modelagem. |
| DP-09 | Ambiente/medição do alvo inicial de desempenho (até 3 s). | Teste/implantação | Definir cenário para RNF-03 antes de verificar o critério. |
| DP-10 | Modelo de dados e cardinalidades finais. | Modelagem | Bloqueia modelagem física; depende de DP-01 a DP-03 e lifecycle. |
| DP-11 | Ausência de cadastro público; convite por e-mail e definição de senha pelo convidado. | Arquitetura | Bloqueia fluxo de identidade; recomendação é adotar convite privado, sujeito a aprovação. |
| DP-12 | Um mestre inicial, jogador com múltiplos personagens, PJ com vínculo a uma conta por vez e revogação sem apagar ficha. | Arquitetura/modelagem | Aprovar papel, cardinalidades e efeito da revogação; necessário ao modelo de acesso. |
| DP-13 | Matriz de permissões completa do README. | Arquitetura | Aprovar cada campo/operação; recomendação: negação por padrão até decisão. |
| DP-14 | Tipos PJ/NPC e modelos completa/simplificada. | Modelagem/funcionalidade específica | Aprovar relações e campos mínimos; NPC simplificado não modifica regras autorais. |
| DP-15 | Estados administrativos rascunho/ativo/arquivado, transições e restauração. | Modelagem | Definir ciclo de vida; morte não deve causar ação automática, conforme proposta a aprovar. |
| DP-16 | Política para máximos de recurso alterados. | Consolidada em DP-04 | ID histórico sem decisão separada; aprovar uma única política em DP-04. |
| DP-17 | Salvamento manual de rascunhos e autosave de recursos/condições/inventário; feedback após confirmação e falha. | Arquitetura/funcionalidade específica | Definir concorrência e estado de gravação antes de especificar persistência; recomendação: não sinalizar sucesso antes da confirmação. |
| DP-18 | Aprovação/prioridade das propostas RF-P01 a RF-P08 anteriores. | Planejamento | Rever propostas na tabela abaixo; incorporá-las ou rejeitá-las explicitamente, sem reutilizar IDs RF descontinuados. |
| DP-19 | Semântica de exclusão, retenção, tratamento de mídia e vínculos associados. | Modelagem/funcionalidade específica | Bloqueia o fluxo destrutivo e parte do modelo de ciclo de vida; não bloqueia leitura/criação básica. |
| DP-20 | Quais campos/relacionamentos são copiados na duplicação de ficha. | Funcionalidade específica/modelagem | Bloqueia critérios completos de duplicação; não bloqueia demais fluxos de personagem. |

### Propostas de requisitos aguardando decisão

As propostas RF-P01...RF-P08 foram introduzidas antes da consolidação e não são requisitos formais. Serão consideradas absorvidas, substituídas ou rejeitadas no processo de aprovação: convite sem cadastro público; revogação sem perda de ficha; lifecycle administrativo; NPC simplificado; autosave e feedback; ajuste de valores atuais quando máximo muda; bloqueio de edição direta de derivados em ficha completa; cardinalidade de vínculo. A matriz de permissões proposta no README e as decisões DP-01 a DP-17 também aguardam aprovação.

## Dependências reais para avançar

- **Arquitetura de identidade/autorização:** DP-01, DP-02, DP-11, DP-12 e DP-13.
- **Modelo de ficha e dados:** DP-03, DP-10, DP-12, DP-14, DP-15 e DP-19.
- **Duplicação:** DP-20 bloqueia somente a definição dos campos copiados.
- **Persistência/UX de gravação:** DP-17; impacta fluxos, não bloqueia toda a arquitetura.
- **Implementação de regras específicas:** DP-05 só bloqueia os cálculos/validações que dependem delas.
- **Implantação:** DP-07 e DP-09 bloqueiam o desenho operacional/aceitação correspondentes.
- **Design visual e upload:** DP-08 e DP-06 afetam essas funcionalidades, não o núcleo de domínio.

## Rastreabilidade e governança

RF/RNF/RN e permissões: [`README.md`](../README.md). Casos e correspondência de UCs: [`casos-de-uso.md`](casos-de-uso.md). Quando tarefas forem transferidas para Issues/Projects, as ferramentas passam a registrar prioridade, responsável, estimativa, dependências e estado operacional; este documento não deve duplicar essa fila.
