# Modelagem de dados

## Objetivo

Definir entidades, relações, validações, privacidade e ciclo de vida antes da configuração do banco.

## Domínio conhecido

Existem contas de jogadores, mestres e fichas de personagens; o mestre também mantém fichas privadas de NPCs e adversários. Isso não determina ainda o esquema relacional.

## Entidades candidatas

Conta/usuário, ficha, tipo de personagem e vínculo de acesso são apenas conceitos iniciais, não um modelo aprovado. Campos, identificadores, cardinalidades e nomenclatura: **pendentes**.

## Dependências

- Propriedade, vínculo, cardinalidades, modelos de ficha e ciclo de vida dependem das decisões de autorização/estado em [`planejamento.md`](planejamento.md#decisoes-pendentes).
- Campos derivados versus persistidos, validação e versionamento devem ser decididos sem armazenar cálculos autorais duplicados.
- Exclusão, retenção, auditoria, backup e migrações aguardam decisões operacionais pertinentes; não bloqueiam o domínio básico por valores mecânicos ausentes.

Modelo físico e migrations não fazem parte desta documentação inicial.
