# Instruções para agentes de programação

Estas instruções aplicam-se a todo trabalho neste repositório.

## Antes de trabalhar

- Consulte o `README.md` (especificação principal) e os documentos complementares pertinentes em `docs/` antes de implementar ou alterar funcionalidades.
- Use o `README.md` como fonte de RF, RNF, RN e matriz de permissões; casos de uso detalham fluxos e não concedem permissões adicionais.
- Consulte `docs/planejamento.md` para decisões pendentes; não replique nem trate propostas como aprovadas.
- Verifique o estado atual do repositório e leia os arquivos existentes antes de modificá-los.
- Respeite o escopo e os critérios de aceite da tarefa. Não amplie o escopo por iniciativa própria.
- Se uma decisão necessária estiver pendente ou ambígua, registre a lacuna e peça esclarecimento; não apresente suposições como decisões aprovadas.

## Regras do sistema de RPG

- Não invente, deduza, altere ou complete mecânicas, termos, valores ou fórmulas do Sistema das Crônicas.
- A fonte central para regras e fórmulas deverá ser [`docs/regras-do-rpg.md`](docs/regras-do-rpg.md), após validação pelo responsável pelo sistema. Até lá, os itens são pendentes.
- Não duplique regras em vários lugares. Implemente regras apenas quando documentadas e aprovadas; mantenha referências à fonte central.

## Qualidade, segurança e privacidade

- Proteja fichas e dados pessoais: respeite autorização e propriedade, aplique acesso mínimo necessário e não exponha conteúdo privado em interfaces, logs ou respostas de erro.
- Nunca inclua credenciais, tokens, chaves ou segredos em código, documentação, commits, logs ou exemplos reais. Use variáveis de ambiente e exemplos inequivocamente fictícios quando apropriado.
- Crie ou atualize testes para funcionalidades críticas, especialmente autenticação, autorização, isolamento de dados e operações de fichas.
- Atualize a documentação quando uma mudança aprovada alterar comportamento, arquitetura, dados, segurança ou fluxo de trabalho.

## Limites de alteração

- Não realize ações destrutivas (por exemplo, apagar dados ou arquivos, sobrescrever trabalho existente ou executar migrações irreversíveis) sem autorização explícita.
- Não instale dependências, configure serviços externos ou altere infraestrutura sem que a tarefa autorize.
- Não faça commit ou push sem autorização explícita.
