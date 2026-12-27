# Instruções para agentes

- Respeite o escopo, os requisitos e a matriz de permissões do [`README.md`](README.md).
- Consulte [`docs/regras-do-rpg.md`](docs/regras-do-rpg.md) antes de qualquer trabalho que envolva mecânicas; não invente, deduza ou altere regras.
- Preserve a arquitetura descrita em [`docs/arquitetura.md`](docs/arquitetura.md); não introduza dependências ou decisões técnicas fora da tarefa.
- Proteja dados e credenciais: não exponha fichas privadas, informações pessoais, tokens ou segredos em código, logs, mensagens ou documentação.
- Valide as alterações e crie/execute testes pertinentes, especialmente para autorização, privacidade e integridade.
- Evite mudanças fora da tarefa; quando faltar uma decisão funcional ou mecânica, registre a pendência em vez de assumir uma resposta.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
