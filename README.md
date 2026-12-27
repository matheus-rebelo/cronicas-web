# Crônicas de Erberus — Gerenciador de Personagens

> Aplicação web privada para gerenciamento de fichas de personagens do Sistema das Crônicas.

**Versão documental:** 0.1.0 · **Status:** planejamento · **Metodologia:** desenvolvimento incremental

## 1. Apresentação

Crônicas de Erberus é um cenário autoral de RPG de mesa com regras próprias, o Sistema das Crônicas. O projeto propõe uma aplicação web para que mestre e jogadores gerenciem fichas usadas nas sessões, sem substituir a condução narrativa ou a arbitragem do mestre.

## 2. Proposta

Centralizar fichas em um espaço privado e compatível com o Sistema das Crônicas, apoiando a criação, consulta e atualização autorizada de personagens.

## 3. Objetivos

- Oferecer ao mestre ferramentas para administrar usuários, fichas e NPCs privados.
- Permitir que jogadores consultem e atualizem informações autorizadas de seus personagens.
- Validar fichas e calcular características derivadas somente conforme regras documentadas.
- Proteger informações privadas e manter a aplicação simples e evolutiva.

## 4. Escopo

### MVP

Autenticação e permissões; áreas de mestre e jogador; criação, edição e visualização de fichas; rascunhos e validação; vínculo de personagens; informações narrativas; atributos e opções mecânicas; cálculos documentados; recursos, condições, equipamentos e inventário; retratos; notas privadas do mestre; biblioteca privada de NPCs; interface responsiva.

Ficha simplificada de NPC, salvamento automático e algumas permissões permanecem propostas até aprovação. Regras/catálogos mecânicos pendentes bloqueiam somente as funções que deles dependem.

### Fora do escopo inicial

VTT/tabuleiro, mapas e movimentação interativos, automação de combate/iniciativa/rolagem, comunicação, compêndio público, sincronização contínua com Obsidian, geração de imagens por IA, marketplace, progressão automatizada, múltiplas campanhas e operação integral offline. RF-77 mantém funções futuras identificadas sem incluí-las no MVP.

## 5. Requisitos funcionais

Os IDs mantidos são âncoras históricas. Os demais IDs antigos não serão reutilizados. Correspondência completa RF-01 a RF-80 após consolidação:

| ID | Requisito consolidado | Prioridade |
|---|---|---|
| RF-01 | Autenticar usuário, encerrar sessão e recuperar acesso. | Essencial |
| RF-03 | Identificar e distinguir os papéis de mestre e jogador. | Essencial |
| RF-05 | Mestre administrar acesso dos jogadores, incluindo convite e revogação conforme decisões aprovadas. | Essencial |
| RF-06 | Restringir dados e operações conforme papel, vínculo e permissões. | Essencial |
| RF-07 | Mestre criar e gerenciar fichas: editar, salvar rascunho, duplicar, arquivar/restaurar e excluir com confirmação. | Essencial; duplicação e arquivamento importantes |
| RF-08 | Usuário consultar ficha completa à qual tenha acesso. | Essencial |
| RF-11 | Mestre vincular e desvincular personagem de conta de jogador. | Essencial |
| RF-13 | Validar conclusão de fichas com regras documentadas e persistir alterações; não indicar gravação como concluída antes da confirmação. | Essencial |
| RF-16 | Pesquisar e filtrar personagens por nome e critérios disponíveis. | Importante |
| RF-17 | Adicionar, substituir e remover retrato, respeitando validação e autorização. | Essencial |
| RF-18 | Registrar identidade, aparência, histórico, personalidade, motivações, objetivos, crenças, princípios, origem narrativa e anotações pessoais. | Essencial |
| RF-25 | Registrar atributos, perícias, graus, especializações e distribuições de perícias conforme regras documentadas. | Essencial |
| RF-28 | Selecionar etnia, origem, perfil, trilhas, talentos e habilidades e associar os conteúdos correspondentes conforme regras documentadas. | Essencial |
| RF-38 | Calcular e atualizar características derivadas documentadas, incluindo Defesa Natural e deslocamento; não editar derivados diretamente em ficha completa. | Essencial |
| RF-41 | Exibir e atualizar PV, PE e PM; apresentar estado de Moral e gerenciar condições/modificadores conforme regras documentadas. | Essencial; modificadores importantes |
| RF-51 | Consultar catálogo; gerenciar equipamentos, inventário, quantidades, equipamentos ativos, durabilidade, suprimentos e moedas; validar patrimônio inicial e permitir itens personalizados do mestre. | Essencial; itens personalizados importantes |
| RF-65 | Disponibilizar área do mestre para gerenciar jogadores, fichas, biblioteca privada de NPCs e anotações privadas; ajustes somente quando autorizados. | Essencial |
| RF-71 | Disponibilizar área do jogador para listar fichas vinculadas, consultar conteúdo e atualizar somente campos autorizados. | Essencial |
| RF-77 | Futuramente, considerar exportação, histórico, progressão automatizada após definição das regras e múltiplas campanhas. | Desejável/futuro; não MVP |

### Correspondência dos requisitos funcionais anteriores

| IDs anteriores | Consolidado em |
|---|---|
| RF-01, RF-02, RF-04 | RF-01 |
| RF-03 | RF-03 |
| RF-05 | RF-05 |
| RF-06 | RF-06 |
| RF-07, RF-09, RF-10, RF-12, RF-14, RF-15 | RF-07 |
| RF-08, RF-73 | RF-08 |
| RF-11 | RF-11 |
| RF-13 | RF-13 |
| RF-16 | RF-16 |
| RF-17 | RF-17 |
| RF-18 a RF-24 | RF-18 |
| RF-25 a RF-27, RF-31, RF-32 | RF-25 |
| RF-28 a RF-30, RF-33 a RF-37, RF-40, RF-75 | RF-28 |
| RF-38, RF-39, RF-45, RF-46 | RF-38 |
| RF-41 a RF-44, RF-47 a RF-50 | RF-41 |
| RF-51 a RF-64, RF-76 | RF-51 |
| RF-65 a RF-70 | RF-65 |
| RF-71, RF-72, RF-74 | RF-71 |
| RF-77 a RF-80 | RF-77 |

## 6. Requisitos não funcionais

| ID | Categoria | Critério |
|---|---|---|
| RNF-01 | Usabilidade | Operações principais têm controles identificáveis; falhas de validação, carregamento e persistência são compreensíveis e não expõem detalhes sensíveis. |
| RNF-02 | Responsividade e compatibilidade | Funciona a partir de 360 px sem perda de funções essenciais e nas versões recentes dos principais navegadores modernos. |
| RNF-03 | Desempenho | Meta inicial de até 3 s para páginas principais, em condições de teste documentadas. |
| RNF-04 | Segurança | Autenticação segura; credenciais, chaves e segredos não são expostos no código público ou ao cliente. |
| RNF-05 | Privacidade e autorização | Operações são autorizadas no servidor/banco; jogador não acessa dados de terceiros sem autorização. |
| RNF-08 | Integridade e uploads | Dados são validados antes da persistência; uploads validam formato, tamanho e autorização. |
| RNF-09 | Confiabilidade e recuperabilidade | Dados confirmados permanecem disponíveis após nova sessão/recarregamento; há procedimento de backup e restauração. |
| RNF-10 | Manutenibilidade e extensibilidade | Separar interface, domínio, validação e persistência; usar TypeScript estrito e centralizar regras/fórmulas para evoluir conteúdo sem reconstrução integral. |
| RNF-14 | Acessibilidade | Identificação adequada, contraste legível, foco visível e navegação por teclado. |
| RNF-15 | Identidade visual | Interface consistente com as diretrizes em [Design e interface](docs/design-e-interface.md). |
| RNF-16 | Versionamento, rastreabilidade e portabilidade | Versionar código/documentos/migrations e relacionar requisitos, regras, tarefas e testes por IDs; documentar ambiente reproduzível. |
| RNF-17 | Testabilidade | Regras documentadas, validações e operações críticas de autorização possuem testes automatizados. |
| RNF-20 | Implantação | Produção utiliza HTTPS. |

Correspondência dos antigos RNF: RNF-01/22→01; 02/13→02; 03→03; 04/07→04; 05/06→05; 08/23→08; 09/18→09; 10/11/12/19→10; 14→14; 15→15; 16/21/24→16; 17→17; 20→20.

## 7. Regras de negócio e permissões

### Regras

| ID | Regra consolidada |
|---|---|
| RN-01 | Somente usuários autenticados acessam informações privadas. |
| RN-02 | A aplicação distingue mestre e jogador; jogador não eleva as próprias permissões (antigo RN-09). |
| RN-03 | Jogador acessa somente personagens vinculados à própria conta. |
| RN-04 | Mestre administra personagens sob sua responsabilidade. |
| RN-05 | NPC é privado por padrão. |
| RN-06 | Criar, excluir e vincular personagens são operações do mestre. |
| RN-07 | Campos estruturais são alterados pelo mestre; exceções dependem da matriz aprovada (antigo RN-08). |
| RN-10 | Anotações privadas do mestre não são disponibilizadas ao jogador, inclusive em respostas de serviços. |
| RN-11 | Fichas completas seguem regras oficiais documentadas; regras incompletas não são inferidas (antigos RN-12 a RN-17 e RN-20). |
| RN-18 | Rascunho pode ser incompleto; ficha completa só é concluída após validações obrigatórias (antigo RN-19). |
| RN-21 | Características derivadas usam fórmulas oficiais e atualizam quando suas origens mudam; não são editadas diretamente em ficha completa (antigo RN-22). |
| RN-23 | Valores atuais de PV/PE/PM respeitam limites; estado de Moral segue a regra documentada; condições e durabilidade respeitam limites; itens/valores não são negativos; modificadores não alteram permanentemente valores naturais (antigos RN-23/24/26/27/30/36; limites mecânicos na fonte RPG). |
| RN-28 | Não automatizar efeitos de combate fora do escopo. |
| RN-29 | Equipamentos seguem catálogo; itens personalizados não alteram catálogo padrão (antigo RN-37). |
| RN-38 | Duplicação cria ficha independente. |
| RN-39 | Exclusão exige confirmação. |
| RN-40 | Arquivamento preserva a ficha e a separa das ativas. |
| RN-41 | Dados privados não são expostos em logs, erros ou arquivos públicos. |

Mecânicas, valores, fórmulas, conversão monetária, catálogos e distinções próprias do RPG são mantidos exclusivamente em [`docs/regras-do-rpg.md`](docs/regras-do-rpg.md), sem reprodução aqui. RN-31 a RN-35, RN-25 e as regras de criação transferem-se para essa fonte; RN-42 a RN-44 são diretrizes/govenança em `AGENTS.md` e na governança do documento do RPG, não regras funcionais.

### Matriz de permissões

Esta é a referência central. **A matriz abaixo ainda é proposta integralmente**, não uma aprovação; até aprovação, não conceder permissões ao jogador por inferência. Todo acesso de jogador se limita a personagens vinculados à sua conta.

| Operação/informação | Mestre | Jogador |
|---|---|---|
| Criar, excluir, duplicar, arquivar/restaurar, vincular/desvincular fichas | Permitido | Proibido |
| Consultar fichas de outros jogadores e gerenciar usuários | Permitido | Proibido |
| Nome e idade | Permitido | Somente leitura |
| Retrato e conteúdo narrativo | Permitido | Permitido |
| Atributos, perícias, opções mecânicas, habilidades e nível | Permitido | Somente leitura |
| Consultar derivados; atualizar PV/PE/PM; inventário, moedas, durabilidade e condições | Permitido | Permitido |
| Anotações pessoais | Permitido | Permitido |
| Anotações privadas do mestre e NPCs privados | Permitido | Sem acesso |
| Ajustes estruturais | Permitido conforme regras/autorização | Somente se explicitamente autorizado |

### Decisões funcionais pendentes

- **DP-01/11:** sem cadastro público; convite de jogador por e-mail pelo mestre e definição de senha pelo convidado.
- **DP-02/13:** aprovar matriz e permissões exatas dos jogadores; negação por padrão até aprovação.
- **DP-12:** aprovar um mestre inicial, múltiplos personagens por jogador, vínculo de PJ com uma conta por vez e revogação sem exclusão.
- **DP-03/14:** aprovar ficha completa para PJ e modelo simplificado exclusivo para NPC, inclusive campos livres e derivados manuais; não altera regras do RPG.
- **DP-15:** aprovar estados administrativos rascunho/ativo/arquivado e transições; morte não altera estado automaticamente.
- **DP-04/16:** aprovar preservação de PV/PE/PM atuais ao mudar máximos (`min(valorAtualAnterior, valorMaximoNovo)`), sem recuperação automática quando o máximo aumenta; DP-16 é referência histórica consolidada em DP-04.
- **DP-17:** aprovar salvamento manual de rascunhos e autosave de alterações válidas de recursos, condições e inventário em fichas concluídas; mostrar sucesso somente após confirmação do serviço.
- **DP-19/20:** definir efeitos/retensão da exclusão e campos copiados na duplicação.
- **DP-18:** dar destino explícito às antigas propostas RF-P01 a RF-P08; elas não são requisitos formais e estão representadas nos itens pendentes acima.

DP-05 registra regras mecânicas pendentes em [`docs/regras-do-rpg.md`](docs/regras-do-rpg.md). DP-06, DP-07, DP-09, DP-10, DP-21 e DP-22 estão em [`docs/arquitetura.md`](docs/arquitetura.md); DP-08 (identidade visual) está em [`docs/design-e-interface.md`](docs/design-e-interface.md). DP-18 acompanha a disposição das propostas RF-P antigas, agora agrupadas nas decisões acima.

## 8. Tecnologias

Stack prevista, ainda não configurada: Next.js, React, TypeScript, Tailwind CSS, Supabase, PostgreSQL, Vitest, Playwright, GitHub Actions e Vercel. shadcn/ui, Lucide, Zod, ESLint e Prettier foram citados como opções, sem adoção confirmada. Detalhes/decisões técnicas em [Arquitetura](docs/arquitetura.md).

## 9. Roadmap

1. Documentação, arquitetura e design.
2. Infraestrutura.
3. Autenticação e permissões.
4. Gerenciamento de fichas.
5. Interfaces.
6. Testes e publicação.

GitHub Issues será usado para detalhar tarefas, critérios de aceitação e acompanhamento. O [backlog candidato](docs/backlog.md) permanece temporariamente até suas atividades serem transferidas para Issues.

## 10. Documentação complementar

- [Regras do RPG](docs/regras-do-rpg.md): referência autoral de regras e mecânicas.
- [Arquitetura](docs/arquitetura.md): stack, estrutura, dados, segurança, testes e implantação.
- [Design e interface](docs/design-e-interface.md): visual, telas, navegação e fluxos essenciais.
- [AGENTS.md](AGENTS.md): instruções de desenvolvimento.
- [CHANGELOG.md](CHANGELOG.md): histórico.

## 11. Instalação e execução

A aplicação ainda não foi implementada nem configurada. Não existem comandos validados de instalação ou execução; serão documentados após a etapa de infraestrutura. Não incluir credenciais reais no repositório.
