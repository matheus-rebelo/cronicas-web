# Arquitetura

## Objetivo

Registrar a arquitetura e as decisões técnicas após aprovação. Este documento não configura nem implementa infraestrutura.

## Direção tecnológica prevista

Next.js, React, TypeScript e Tailwind CSS para a aplicação; Supabase e PostgreSQL para serviços/dados; Vitest e Playwright para testes; GitHub Actions para automação; Vercel para hospedagem. Seleção final, versões e topologia **pendentes**.

## Princípios

- Separar apresentação, autorização, regras de domínio e persistência.
- Centralizar regras e fórmulas do RPG na fonte definida em [`regras-do-rpg.md`](regras-do-rpg.md); evitar duplicação.
- Aplicar autorização no servidor e isolamento de dados por usuário/escopo autorizado.
- Não expor segredos no cliente, repositório ou logs.

## Estado e dependências

Este documento descreve princípios, não decisões aprovadas nem arquitetura implementada. Decisões de identidade, autorização e persistência que afetam a arquitetura estão centralizadas em [`planejamento.md`](planejamento.md#decisoes-pendentes). Adotar a stack e os limites finais após aprovação; não é necessário aguardar definições mecânicas sem impacto estrutural.
