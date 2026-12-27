# 6. Modelagem de dados

## Objetivo

Definir entidades, relações, validações, privacidade e ciclo de vida antes da configuração do banco.

## Domínio conhecido

Existem contas de jogadores, mestres e fichas de personagens; o mestre também mantém fichas privadas de NPCs e adversários. Isso não determina ainda o esquema relacional.

## Entidades candidatas

Conta/usuário, ficha, tipo de personagem e vínculo de acesso são apenas conceitos iniciais, não um modelo aprovado. Campos, identificadores, cardinalidades e nomenclatura: **pendentes**.

## Requisitos e decisões pendentes

- Propriedade, vínculo jogador-ficha e escopo do mestre.
- Isolamento e políticas de autorização no banco.
- Campos derivados versus persistidos, validação e versionamento.
- Exclusão, retenção, auditoria, backup e migrações.

Não configurar PostgreSQL/Supabase nem criar migrações nesta etapa documental.
