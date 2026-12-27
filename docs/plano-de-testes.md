# Plano de testes

## Objetivo

Definir estratégia para verificar comportamento, privacidade e regressões.

## Ferramentas previstas

Vitest e Playwright; versões, configuração e cobertura-alvo **pendentes**.

## Cobertura a planejar

- Testes unitários de regras documentadas e aprovadas (sem inventar mecânicas).
- Testes de integração de persistência e autorização.
- Testes ponta a ponta dos fluxos de jogador e mestre.
- Casos negativos de acesso cruzado e exposição de dados.
- Acessibilidade e validação em navegadores/dispositivos definidos.

## Critérios pendentes

Dados de teste, ambientes, estratégia de mocks, limites de cobertura, execução no CI e critérios de aceite por funcionalidade. A matriz de permissões é a do [`README.md`](../README.md); requisitos consolidados e IDs de casos estão em [`casos-de-uso.md`](casos-de-uso.md). Não manter cópias desses catálogos neste plano. O cenário de medição de desempenho (RNF-03) consta entre decisões em [`planejamento.md`](planejamento.md#decisoes-pendentes).
