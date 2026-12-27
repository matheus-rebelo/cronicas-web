# Crônicas de Erberus

## Apresentação do projeto

Crônicas de Erberus é uma aplicação web privada voltada à criação, ao armazenamento, à edição e à visualização de fichas de personagens do Sistema das Crônicas, um sistema autoral de RPG de mesa.

## Proposta do projeto

Oferecer espaços de trabalho distintos para jogadores e mestres, com acesso às fichas conforme os vínculos e as autorizações definidos para cada conta. As políticas específicas de acesso ainda precisam ser detalhadas.

## Objetivo geral

Disponibilizar uma aplicação privada para gerenciar fichas de personagens do Sistema das Crônicas.

## Objetivos específicos

- Permitir ao jogador consultar fichas vinculadas à sua conta.
- Permitir ao mestre gerenciar fichas dos jogadores.
- Permitir ao mestre criar, editar e armazenar privadamente fichas de NPCs e adversários.

Detalhes de fluxo e critérios verificáveis: **pendentes de definição**.

## Público-alvo

- **Jogadores:** pessoas com conta e fichas vinculadas a ela.
- **Mestres:** pessoas que gerenciam fichas dos jogadores e fichas privadas de NPCs/adversários.

Personas, faixa etária, forma de cadastro e critérios de designação de papel: **pendentes**.

## Escopo e limitações

### Incluído

- Área do jogador para acesso a fichas vinculadas à conta.
- Área do mestre para gerenciamento das fichas dos jogadores e manutenção privada de fichas de NPCs e adversários.

### Fora do escopo

- Tabuleiros virtuais.
- Mapas interativos.
- Combate automatizado.
- Compêndios públicos de regras.

Permissões detalhadas, compartilhamento, exclusão/arquivamento, limites por mesa/campanha e demais limitações: **pendentes de definição**.

## Requisitos funcionais (RF)

- **RF-01:** a área do jogador deverá permitir acesso às fichas vinculadas à conta.
- **RF-02:** a área do mestre deverá permitir gerenciamento das fichas dos jogadores.
- **RF-03:** a área do mestre deverá permitir criar, editar e armazenar privadamente fichas de NPCs e adversários.

Detalhamento, permissões exatas, prioridade e critérios de aceite: **pendentes**.

## Requisitos não funcionais (RNF)

- **RNF-01:** fichas e informações devem permanecer privadas e acessíveis somente a usuários autorizados.
- **RNF-02:** credenciais e segredos não devem ser expostos.
- **Pendentes:** metas de segurança, acessibilidade, desempenho, compatibilidade, disponibilidade, auditoria, backup e recuperação.

## Regras de negócio (RN)

- **RN-01:** a aplicação terá áreas de jogador e mestre.
- **RN-02:** jogadores acessam fichas vinculadas à sua conta.
- **RN-03:** mestres gerenciam fichas dos jogadores e mantêm fichas de NPCs e adversários em armazenamento privado.
- **RN-04:** tabuleiros virtuais, mapas interativos, combate automatizado e compêndios públicos de regras não fazem parte do escopo.

Quem pode criar, vincular, compartilhar, transferir, arquivar ou excluir fichas; como mestres são designados; e as regras de consentimento, auditoria e ciclo de vida dos dados: **pendentes de definição**. Mecânicas do RPG não são regras de negócio presumidas; consulte [Regras do RPG](docs/regras-do-rpg.md).

## Tecnologias utilizadas

Tecnologias **previstas**, ainda não confirmadas como instaladas ou configuradas: Next.js, React, TypeScript, Tailwind CSS, Supabase, PostgreSQL, Vitest, Playwright, GitHub Actions e Vercel.

Versões, seleção final e configuração: **pendentes**.

## Visão geral da arquitetura

A direção prevista é uma aplicação web com Next.js, React, TypeScript e Tailwind CSS, serviços/dados com Supabase e PostgreSQL, testes com Vitest e Playwright, automação com GitHub Actions e hospedagem na Vercel. A topologia, os limites de módulos e as decisões de autenticação/autorização ainda não foram aprovados. Não há banco nem aplicação configurados nesta etapa.

Ver [Arquitetura](docs/arquitetura.md) e [Modelagem de dados](docs/modelagem-de-dados.md).

## Roadmap de desenvolvimento

Etapas sugeridas, sem datas ou compromisso de entrega:

1. Levantar e validar regras do RPG, requisitos, permissões e fluxos.
2. Aprovar arquitetura, modelo de dados e proposta de interface.
3. Planejar e implementar incrementos priorizados com testes.
4. Validar segurança, acessibilidade e critérios de aceite.
5. Preparar implantação e operação.

Prioridades, responsáveis, estimativas, marcos e critérios de pronto/concluído: **pendentes**. O planejamento de trabalho é incremental, usando Kanban, GitHub Issues, GitHub Projects e Conventional Commits; detalhes em [Planejamento](docs/planejamento.md) e [Backlog](docs/backlog.md).

## Documentação complementar

- [Arquitetura](docs/arquitetura.md)
- [Modelagem de dados](docs/modelagem-de-dados.md)
- [Casos de uso](docs/casos-de-uso.md)
- [Design e interface](docs/design-e-interface.md)
- [Planejamento](docs/planejamento.md)
- [Backlog](docs/backlog.md)
- [Plano de testes](docs/plano-de-testes.md)
- [Implantação](docs/implantacao.md)
- [Regras do RPG](docs/regras-do-rpg.md)

## Instalação e execução

**Pendente:** ainda não há aplicação, manifesto de dependências, configuração de ambiente ou serviços implementados. Portanto, não existem comandos de instalação ou execução validados. Esta especificação não autoriza instalar dependências nem configurar o banco.

Quando a implementação for iniciada, documentar aqui os pré-requisitos, variáveis de ambiente (sem valores secretos), comandos de instalação, execução local e testes. Consulte também [Implantação](docs/implantacao.md).

## Status do projeto

**Fase de organização documental.** A aplicação não foi implementada; as tecnologias são previstas. Regras do RPG, requisitos detalhados, permissões e decisões de arquitetura/dados permanecem pendentes. Não interpretar pendências como requisitos aprovados.

Consulte [`AGENTS.md`](AGENTS.md) para as instruções permanentes de contribuição e [`CHANGELOG.md`](CHANGELOG.md) para o histórico.
