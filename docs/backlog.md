# Backlog candidato

## Uso

Este documento fornece candidatos iniciais para GitHub Issues, não substitui Issues/Projects após sua criação. Requisitos e prioridades aprovados têm fonte no [`README.md`](../README.md); decisões pendentes têm registro único em [`planejamento.md`](planejamento.md#decisoes-pendentes). Itens não são autorização de implementação.

## Entregas candidatas e dependências

| Incremento | Atividades candidatas | Dependências principais |
|---|---|---|
| 1. Documentação e planejamento | Aprovar requisitos consolidados, matriz de permissões, casos de uso e decisões pendentes. | Responsável pelo projeto; decisões do planejamento. |
| 2. Infraestrutura | Inicializar aplicação e ambientes; documentar configuração reprodutível. | Aprovação da stack e ambiente; não requer catálogo de habilidades. |
| 3. Autenticação e persistência | Fluxos de sessão/invite conforme decisão; modelo de contas, vínculos e políticas de acesso. | DP-01/02/10/11/12/13/17. |
| 4. Gerenciamento de fichas | CRUD autorizado, rascunho/conclusão, modelos e campos; implementar apenas cálculos documentados. | DP-03/14/15/19; duplicação também depende de DP-20; regras específicas somente para validações/calculadoras dependentes. |
| 5. Interfaces do mestre e jogador | Bibliotecas, consulta, edição autorizada e feedback de salvamento. | Matriz aprovada e casos de uso revisados; DP-06/08/17 onde aplicável. |
| 6. Testes e publicação | Cobertura de requisitos críticos, segurança, recuperação e publicação. | Plano de testes; DP-07/09; critérios de aceite aprovados. |

## Critérios para Issues

Cada Issue deve citar IDs RF/RNF/RN e UC pertinentes, resultado observável, prioridade, dependências e critérios de aceite. Manter a terminologia dos IDs consolidados; consultar as tabelas de correspondência no README e em casos de uso para Issues históricas.

## Fora do escopo / futuro

VTT, mapas interativos, combate automatizado, rolagens/iniciativa, comunicação, compêndio público, marketplace, geração de imagens, sync contínuo com Obsidian, progressão automatizada e múltiplas campanhas não entram no MVP. RF-77 a RF-80 permanecem explicitamente futuros/desejáveis. Mecânicas e catálogos pendentes em [`regras-do-rpg.md`](regras-do-rpg.md) não devem ser inventados nem tratados como backlog de software até estarem definidos.
