# Arquitetura

## Objetivo

Registrar a arquitetura aprovada e suas decisões. Este documento não configura nem implementa infraestrutura.

## Direção tecnológica prevista

Next.js, React, TypeScript e Tailwind CSS para a aplicação; Supabase e PostgreSQL para serviços/dados; Vitest e Playwright para testes; GitHub Actions para automação; Vercel para hospedagem. Seleção final, versões e topologia **pendentes**.

## Princípios

- Separar apresentação, autorização, regras de domínio e persistência.
- Centralizar regras e fórmulas do RPG na fonte definida em [`regras-do-rpg.md`](regras-do-rpg.md); evitar duplicação.
- Aplicar autorização no servidor e isolamento de dados por usuário/escopo autorizado.
- Não expor segredos no cliente, repositório ou logs.

## Decisões pendentes

Diagrama e limites de módulos; estratégia de autenticação; políticas de autorização/RLS; ambientes; integração e tratamento de erros; observabilidade; ADRs; implantação e recuperação.
