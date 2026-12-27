# Planejamento

## Objetivo

Organizar o desenvolvimento incremental e tornar decisões, prioridades e entregas visíveis.

## Metodologia

Kanban com GitHub Issues e GitHub Projects. Convenção de commits: Conventional Commits.

## Etapas sugeridas

1. **Requisitos:** elaboração inicial registrada no [`README.md`](../README.md); aprovação e resolução das propostas pendentes ainda necessárias.
2. **Casos de uso:** catálogo UC-01 a UC-30 especificado em [`casos-de-uso.md`](casos-de-uso.md); em revisão, com dependências mecânicas e decisões de autorização identificadas.
3. **Próximas etapas documentais:** aprovar políticas de acesso e persistência; detalhar arquitetura e modelagem de dados; validar interface e plano de testes.
4. **Após aprovação:** planejar incrementos priorizados, implementar e testar.
5. Validar segurança, acessibilidade e critérios de aceite; preparar implantação e operação.

Sequência é orientativa. Responsáveis, estimativas, marcos, prioridades de execução, capacidade e critérios de pronto/concluído: **pendentes**.

## Estado da documentação nesta etapa

| Atividade | Estado |
|---|---|
| Elaboração inicial dos requisitos | Concluída como documentação; aprovação/revisão pendente |
| Consolidação de propostas de funcionamento | Registrada no README; aprovação pendente |
| Especificação UC-01 a UC-30 | Elaborada; em revisão |
| Diagramas de fluxo e sequência | Incluídos em `casos-de-uso.md`; revisão pendente |
| Rastreabilidade RF/RN | Incluída; lacunas listadas para validação |
| Arquitetura detalhada | Próxima etapa; depende das decisões listadas abaixo |
| Modelagem de dados | Próxima etapa; depende de acesso, vínculos, modelos e estados aprovados |

### Dependências para arquitetura/modelagem

- Aprovar cadastro/invites, papéis e matriz de permissões.
- Definir cardinalidade e ciclo de vida de contas, vínculos e fichas.
- Aprovar PJ/NPC, modelos completa/simplificada e campos aplicáveis.
- Aprovar estados administrativos, exclusão, restauração e retenção.
- Definir persistência/autosave, concorrência e comportamento de falha.
- Completar/validar regras e catálogos mecânicos necessários às fichas completas.

## Gestão

Definir colunas do Kanban, etiquetas, templates adicionais, política de branches/revisões e integração com Projects: **pendentes**.
