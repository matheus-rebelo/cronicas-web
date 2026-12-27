# Backlog

## Objetivo

Manter trabalho candidato rastreável; priorização e aceite devem ocorrer nas GitHub Issues/Projects.

## Épicos candidatos

- **E-01:** identidade e acesso privado — detalhes pendentes.
- **E-02:** consulta de fichas pelo jogador — detalhes pendentes.
- **E-03:** gerenciamento de fichas de jogadores pelo mestre — detalhes pendentes.
- **E-04:** fichas privadas de NPCs e adversários — detalhes pendentes.
- **E-05:** qualidade, segurança e operação — detalhes pendentes.

Não são tarefas autorizadas nem requisitos completos. Dependências, prioridades, critérios de aceite, estimativas e vínculo com issues: **pendentes**.

## Atividades desta etapa

| ID candidato | Atividade | Dependências | Estado |
|---|---|---|---|
| B-01 | Revisar e aprovar requisitos RF/RNF/RN consolidados no README, sem renumerar IDs. | Aprovação do responsável | Em revisão |
| B-02 | Aprovar convites privados, ausência de cadastro público, papel de mestre e revogação de acesso. | B-01 | Pendente |
| B-03 | Aprovar matriz de permissões e escopo por vínculo. | B-01, B-02 | Pendente |
| B-04 | Aprovar distinção PJ/NPC e modelos completa/simplificada. | Regras do RPG e B-01 | Pendente |
| B-05 | Aprovar estados rascunho/ativo/arquivado e transições, exclusão e restauração. | B-01, B-03 | Pendente |
| B-06 | Aprovar persistência manual, autosave, indicação de estado e falhas. | B-03, B-05 | Pendente |
| B-07 | Aprovar regra proposta para mudança dos máximos de PV/PE/PM. | Responsável pelo projeto; verificar consistência com regras do RPG | Pendente |
| B-08 | Revisar os 30 casos de uso e resolver lacunas da matriz de rastreabilidade. | B-01 a B-07 e regras/catalogos pertinentes | Em revisão |
| B-09 | Definir arquitetura detalhada. | B-02 a B-06, B-08 | Próxima etapa, bloqueada por decisões |
| B-10 | Aprovar modelagem conceitual/lógica de dados. | B-02 a B-06, B-09 | Próxima etapa, bloqueada por decisões |
| B-11 | Completar e validar mecânicas/catálogos exigidos por ficha completa. | Responsável pelo Sistema das Crônicas | Pendente; não inferir |

Os IDs B-01... são identificadores candidatos do backlog, não IDs RF/RNF/RN. Devem virar Issues após priorização. RF-P01...RF-P08 no README são propostas e aguardam aprovação; não são requisitos formalmente incorporados.

## Decisões pendentes relacionadas

Consultar DP-01 a DP-18 em [`README.md`](../README.md). Em particular, DP-11 a DP-18 bloqueiam detalhamento de autorização, vínculos, tipos/modelos, estados, persistência e atualização de recursos. A aprovação não deve alterar os identificadores existentes RF-01...RF-80, RNF-01...RNF-24 e RN-01...RN-44.

## Pendências mecânicas preservadas

Fórmulas de características secundárias; valores e regras detalhadas de PV/PE/PM e Moral; perícias e graus; conteúdos de etnias, origens, perfis, talentos, habilidades, condições e equipamentos; custos/requisitos e regras de NPCs seguem pendentes conforme [`regras-do-rpg.md`](regras-do-rpg.md). Não iniciar arquitetura de catálogo nem testes de regras presumindo valores ausentes.

## Fora do escopo conhecido

Tabuleiros virtuais, mapas interativos, combate automatizado e compêndios públicos de regras.
