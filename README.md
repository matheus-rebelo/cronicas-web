# Crônicas de Erberus — Gerenciador de Personagens

> Aplicação web privada para criação, armazenamento e gerenciamento de fichas de personagens do Sistema das Crônicas.

**Versão documental:** 0.1.0 · **Status:** planejamento e revisão · **Metodologia:** Kanban incremental

## 1. Apresentação

Crônicas de Erberus é um cenário autoral de RPG de mesa com regras próprias, o Sistema das Crônicas. Este projeto propõe uma aplicação web para administrar fichas usadas por mestres e jogadores, apoiando as sessões sem substituir a condução narrativa ou a arbitragem do mestre.

## 2. Proposta

Centralizar fichas e oferecer ferramentas compatíveis com as particularidades do Sistema das Crônicas. O acesso será restrito conforme identidade, vínculo e autorização; os detalhes ainda sujeitos a aprovação estão reunidos em [Planejamento — decisões pendentes](docs/planejamento.md#decisoes-pendentes).

## 3. Objetivos

### Objetivo geral

Desenvolver uma aplicação web segura, responsiva e utilizável para criação, gerenciamento e consulta de fichas do Sistema das Crônicas.

### Objetivos específicos

- Centralizar fichas e facilitar o acesso autorizado de jogadores e mestres.
- Apoiar a criação e validação de fichas conforme regras documentadas.
- Calcular características derivadas somente quando suas fórmulas estiverem definidas.
- Facilitar a gestão de informações narrativas, recursos, condições e equipamentos.
- Preservar a privacidade e permitir evolução da aplicação sem duplicar regras do RPG.

## 4. Público-alvo

- **Mestre:** administra usuários e fichas, cria personagens e mantém informações privadas.
- **Jogador:** consulta e atualiza campos autorizados dos personagens vinculados à sua conta.

## 5. Escopo

### Essencial para o MVP

Autenticação e controle de acesso; áreas do mestre e do jogador; criação, edição, validação e rascunhos; vínculo de personagens; fichas completas de PJ; biblioteca privada de NPCs; identidade e informações narrativas; atributos e perícias; opções de etnia/origem/perfil, talentos e habilidades; características derivadas com fórmulas definidas; recursos, condições, equipamentos, inventário e moedas; retratos; notas privadas do mestre; interface responsiva.

Os requisitos funcionais abaixo são a referência detalhada. Prioridades e modelos de ficha NPC simplificada permanecem sujeitos às decisões listadas no [Planejamento](docs/planejamento.md).

### Fora do escopo inicial

VTT/tabuleiro, mapas e movimentação interativos, automação de combate/iniciativa/rolagem de dados, comunicação, compêndio público, sincronização contínua com Obsidian, geração de imagens por IA, marketplace, progressão automatizada, múltiplas campanhas e operação integral offline. Recursos futuros explicitamente priorizados aparecem como desejáveis nos RF; os demais não são compromisso de entrega.

## 6. Requisitos funcionais

Identificadores mantidos são âncoras estáveis. IDs anteriores consolidados não serão reutilizados; a [tabela de correspondência](#correspondencia-dos-requisitos-funcionais) preserva rastreabilidade.

| ID | Requisito consolidado | Prioridade |
|---|---|---|
| RF-01 | Autenticar usuário, encerrar sessão e recuperar acesso. | Essencial |
| RF-03 | Identificar os papéis de mestre e jogador. | Essencial |
| RF-05 | Mestre administrar acesso de jogadores, incluindo convite e revogação, conforme política aprovada. | Essencial |
| RF-06 | Restringir dados e operações conforme papel, vínculo e permissões. | Essencial |
| RF-07 | Mestre criar ficha de personagem jogador (PJ). | Essencial |
| RF-08 | Consultar ficha completa autorizada, em área adequada ao papel. | Essencial |
| RF-09 | Editar informações de ficha conforme autorização do usuário. | Essencial |
| RF-10 | Mestre excluir ficha mediante confirmação. | Essencial |
| RF-11 | Mestre vincular ou desvincular personagem de conta de jogador. | Essencial |
| RF-12 | Salvar fichas incompletas como rascunho. | Essencial |
| RF-13 | Validar ficha completa antes da conclusão, usando regras aplicáveis documentadas. | Essencial |
| RF-14 | Duplicar ficha como personagem independente. | Importante |
| RF-15 | Arquivar e restaurar fichas sem apagar seus dados. | Importante |
| RF-16 | Pesquisar e filtrar personagens por nome e critérios disponíveis. | Importante |
| RF-17 | Adicionar, substituir e remover retrato de personagem. | Essencial |
| RF-18 | Registrar identidade e conteúdo narrativo: nome, idade, aparência, histórico, personalidade, motivações, objetivos, crenças, princípios éticos e reino de origem. | Essencial |
| RF-24 | Registrar anotações pessoais complementares da ficha. | Importante |
| RF-25 | Registrar e validar atributos Físico, Agilidade, Mente e Alma. | Essencial |
| RF-26 | Registrar perícias, graus, especializações e distribuições concedidas por origem/aprendizado, conforme regras documentadas. | Essencial |
| RF-28 | Selecionar etnia/ramificação e associar talento étnico correspondente. | Essencial |
| RF-30 | Selecionar a origem do personagem. | Essencial |
| RF-33 | Selecionar perfil e associar habilidade correspondente. | Essencial |
| RF-35 | Consultar trilhas e registrar habilidades de treinamento adquiridas. | Essencial |
| RF-37 | Registrar nível sem automatizar progressão enquanto regras não estiverem definidas. | Essencial |
| RF-38 | Calcular e atualizar características secundárias documentadas, incluindo Defesa Natural e deslocamento natural; não permitir edição direta em ficha completa. | Essencial |
| RF-40 | Consultar descrições, custos, requisitos e efeitos documentados de talentos e habilidades. | Essencial |
| RF-41 | Exibir máximos e controlar valores atuais de PV, PE e PM; identificar estado de Moral conforme regras documentadas. | Essencial |
| RF-47 | Registrar, atualizar e remover condições; exibir descrições e níveis progressivos documentados. | Essencial |
| RF-50 | Registrar modificadores circunstanciais sem alterar permanentemente valores naturais. | Importante |
| RF-51 | Consultar catálogo documentado de equipamentos, armas, armaduras, escudos e suprimentos medicinais. | Essencial |
| RF-52 | Gerenciar inventário, pertences, itens, quantidades e equipamentos ativos; consultar inventário. | Essencial |
| RF-56 | Controlar durabilidade atual dos equipamentos aplicáveis. | Essencial |
| RF-60 | Registrar moedas de cobre, prata e ouro e calcular equivalências documentadas. | Essencial |
| RF-62 | Controlar patrimônio da criação e impedir compras iniciais acima do orçamento aplicável. | Essencial |
| RF-64 | Mestre registrar equipamento personalizado sem modificar automaticamente o catálogo padrão. | Importante |
| RF-65 | Disponibilizar painel do mestre e acesso à biblioteca de fichas sob sua administração. | Essencial |
| RF-67 | Manter biblioteca privada de NPCs e permitir ao mestre criar, consultar, editar e excluir suas fichas. | Essencial |
| RF-69 | Mestre registrar e consultar anotações privadas, inacessíveis ao jogador. | Essencial |
| RF-70 | Mestre realizar ajustes autorizados, sem contornar regras documentadas ou permissões. | Importante |
| RF-71 | Disponibilizar painel do jogador e listar personagens vinculados à conta. | Essencial |
| RF-77 | Exportar fichas em formato apropriado para impressão/PDF. | Desejável/futuro |
| RF-78 | Consultar histórico de alterações. | Desejável/futuro |
| RF-79 | Automatizar progressão quando as regras correspondentes forem definidas. | Desejável/futuro |
| RF-80 | Organizar personagens e jogadores em múltiplas campanhas independentes. | Desejável/futuro; fora do MVP |

### Correspondência dos requisitos funcionais

Um ID à direita é o requisito consolidado que mantém a referência. IDs descontinuados não serão reaproveitados.

| Requisitos anteriores | Consolidados em |
|---|---|
| RF-01, RF-02, RF-04 | RF-01 |
| RF-03 | RF-03 |
| RF-05 | RF-05 |
| RF-06 | RF-06 |
| RF-07 (criação de PJ) | RF-07; criação de NPC tratada especificamente por RF-67 |
| RF-08, RF-73 | RF-08 |
| RF-09, RF-74 | RF-09 |
| RF-10 | RF-10 |
| RF-11 | RF-11 |
| RF-12 | RF-12 |
| RF-13 | RF-13 |
| RF-14 | RF-14 |
| RF-15 | RF-15 |
| RF-16 | RF-16 |
| RF-17 | RF-17 |
| RF-18 a RF-23 | RF-18 |
| RF-24 | RF-24 |
| RF-25 | RF-25 |
| RF-26, RF-27, RF-31, RF-32 | RF-26 |
| RF-28, RF-29 | RF-28 |
| RF-30 | RF-30 |
| RF-33, RF-34 | RF-33 |
| RF-35, RF-36 | RF-35 |
| RF-37 | RF-37 |
| RF-38, RF-39, RF-45, RF-46 | RF-38 |
| RF-40, RF-75 | RF-40 |
| RF-41 a RF-44 | RF-41 |
| RF-47 a RF-49 | RF-47 |
| RF-50 | RF-50 |
| RF-51, RF-53 a RF-55, RF-59 | RF-51 |
| RF-52, RF-57, RF-58, RF-76 | RF-52 |
| RF-56 | RF-56 |
| RF-60, RF-61 | RF-60 |
| RF-62, RF-63 | RF-62 |
| RF-64 | RF-64 |
| RF-65, RF-66 | RF-65 |
| RF-68 | RF-67 |
| RF-69 | RF-69 |
| RF-70 | RF-70 |
| RF-71, RF-72 | RF-71 |
| RF-77 | RF-77 |
| RF-78 | RF-78 |
| RF-79 | RF-79 |
| RF-80 | RF-80 |

## 7. Requisitos não funcionais

| ID | Categoria | Requisito verificável |
|---|---|---|
| RNF-01 | Usabilidade | Operações principais devem ter controles identificáveis; erros de validação, carregamento e persistência devem ser compreensíveis e não revelar detalhes sensíveis. |
| RNF-02 | Responsividade | A aplicação deve funcionar a partir de 360 px de largura sem perda de funcionalidades essenciais. |
| RNF-03 | Desempenho | Meta inicial de até 3 s para páginas principais em condições de teste documentadas. |
| RNF-04 | Segurança | Usuário não autenticado não consulta informação privada. |
| RNF-05 | Segurança e privacidade | Operações são autorizadas no servidor/banco; jogador não acessa fichas, imagens ou dados privados de terceiros. |
| RNF-07 | Segurança | Credenciais, chaves administrativas e segredos não são incluídos em código público nem enviados ao cliente; upload valida formato, tamanho e autorização. |
| RNF-08 | Integridade | Dados são validados antes da persistência, inclusive quando operações chegam diretamente aos serviços. |
| RNF-09 | Confiabilidade | Dados confirmados como salvos permanecem disponíveis após nova sessão e recarregamento. |
| RNF-10 | Manutenibilidade | Separar responsabilidades de interface, regras, validação e acesso a dados; usar TypeScript com verificação estrita e centralizar fórmulas. |
| RNF-13 | Compatibilidade | Funcionar nas versões recentes dos principais navegadores modernos. |
| RNF-14 | Acessibilidade | Identificação adequada, contraste legível, foco visível e navegação por teclado. |
| RNF-15 | Identidade visual | Interface consistente com diretrizes documentadas em [Design e interface](docs/design-e-interface.md). |
| RNF-16 | Versionamento e portabilidade | Versionar código, documentos e migrations; documentar ambiente de desenvolvimento reproduzível. |
| RNF-17 | Testabilidade | Fórmulas documentadas, validações e operações críticas de autorização possuem testes automatizados. |
| RNF-18 | Recuperabilidade | Existir procedimento documentado para exportação, backup e restauração. |
| RNF-19 | Extensibilidade | Adicionar conteúdo ou modificar regras sem reconstruir integralmente a aplicação. |
| RNF-20 | Implantação | Produção utiliza HTTPS. |
| RNF-21 | Rastreabilidade | Requisitos, regras, tarefas e testes mantêm referências identificáveis entre si. |

### Correspondência dos requisitos não funcionais

| Anteriores | Consolidados em |
|---|---|
| RNF-01, RNF-22 | RNF-01 |
| RNF-02 | RNF-02 |
| RNF-03 | RNF-03 |
| RNF-04 | RNF-04 |
| RNF-05, RNF-06 | RNF-05 |
| RNF-07, RNF-23 | RNF-07 |
| RNF-08 | RNF-08 |
| RNF-09 | RNF-09 |
| RNF-10, RNF-11, RNF-12 | RNF-10 |
| RNF-13 | RNF-13 |
| RNF-14 | RNF-14 |
| RNF-15 | RNF-15 |
| RNF-16, RNF-24 | RNF-16 |
| RNF-17 | RNF-17 |
| RNF-18 | RNF-18 |
| RNF-19 | RNF-19 |
| RNF-20 | RNF-20 |
| RNF-21 | RNF-21 |

## 8. Regras de negócio

Regras de negócio governam a aplicação. Mecânicas, valores, fórmulas e catálogos do Sistema das Crônicas têm fonte única em [Regras do RPG](docs/regras-do-rpg.md); não são reproduzidos aqui.

| ID | Regra consolidada |
|---|---|
| RN-01 | Somente usuário autenticado acessa informação privada. |
| RN-02 | A aplicação distingue mestre e jogador. |
| RN-03 | Jogador acessa somente personagens vinculados à própria conta. |
| RN-04 | Mestre administra personagens sob sua responsabilidade. |
| RN-05 | NPC é privado por padrão. |
| RN-06 | Criação, exclusão e vinculação são operações do mestre. |
| RN-07 | Campos estruturais são alterados pelo mestre; exceções dependem da matriz de permissões aprovada. |
| RN-08 | Cada operação exige autorização explícita aplicável ao papel e ao vínculo. |
| RN-09 | Usuário não pode elevar as próprias permissões administrativas. |
| RN-10 | Anotações privadas do mestre não podem ser disponibilizadas ao jogador, inclusive em respostas de serviços. |
| RN-11 | Ficha completa segue regras do RPG documentadas e aplicáveis. |
| RN-18 | Rascunho pode conter informações incompletas. |
| RN-19 | Ficha completa só é concluída após validações obrigatórias aplicáveis. |
| RN-20 | Regra incompleta ou contraditória não é resolvida arbitrariamente. |
| RN-21 | Características derivadas usam fórmulas documentadas na fonte do RPG e não são editadas diretamente em ficha completa. |
| RN-22 | Alteração em dado de origem atualiza características dependentes, quando fórmula aplicável estiver definida. |
| RN-23 | Valor atual de PV, PE ou PM fica entre zero e seu máximo conforme regra documentada. |
| RN-24 | Estado de Moral deriva da relação entre valores atual e máximo conforme regra documentada. |
| RN-26 | Modificador temporário não altera permanentemente característica natural. |
| RN-27 | Intensidade de condição progressiva respeita limites documentados no RPG. |
| RN-28 | Aplicação não automatiza efeitos de combate, condições ou habilidades fora do escopo aprovado do MVP. |
| RN-29 | Características de equipamento seguem o catálogo documentado. |
| RN-30 | Quantidades de itens e valores monetários não podem ser negativos. |
| RN-36 | Durabilidade atual não pode superar durabilidade máxima documentada. |
| RN-37 | Equipamento personalizado não altera automaticamente catálogo padrão. |
| RN-38 | Duplicação cria ficha independente da original. |
| RN-39 | Exclusão requer confirmação do mestre. |
| RN-40 | Arquivamento preserva ficha e a separa das fichas ativas. |
| RN-41 | Informação privada não é exposta em registros públicos, erros ou arquivos do repositório. |

### Correspondência das regras de negócio

| IDs anteriores | Destino nesta estrutura |
|---|---|
| RN-01 a RN-11 | Permanecem com o mesmo ID. |
| RN-12 a RN-17 | Regras de criação remetidas à fonte autoral em [Regras do RPG](docs/regras-do-rpg.md); RN-11 governa a obrigação da aplicação de aplicar regras documentadas. |
| RN-18 a RN-24 | Permanecem com o mesmo ID. |
| RN-25 | Distinção entre princípios éticos e PM remetida a [Regras do RPG](docs/regras-do-rpg.md). |
| RN-26 a RN-30 | Permanecem com o mesmo ID. |
| RN-31 a RN-35 | Conversão e patrimônio inicial remetidos a [Regras do RPG](docs/regras-do-rpg.md). |
| RN-36 a RN-41 | Permanecem com o mesmo ID. |
| RN-42 a RN-44 | Governança e proibição de importar mecânicas ficam em [Regras do RPG](docs/regras-do-rpg.md) e [AGENTS.md](AGENTS.md), não como regras funcionais da aplicação. |

Os IDs não listados como regra consolidada deixam de ser IDs RN ativos e não serão reutilizados.

## 9. Matriz de permissões

Esta matriz é a referência única de autorização. **Toda a matriz é proposta e depende de aprovação**; até lá, não conceder acesso ao jogador por inferência. Todos os acessos do jogador limitam-se às fichas vinculadas à própria conta.

| Informação/operação | Mestre | Jogador |
|---|---|---|
| Criar, excluir, duplicar, arquivar/restaurar e vincular/desvincular fichas | Permitido | Proibido |
| Consultar fichas de outros jogadores e gerenciar usuários | Permitido | Proibido |
| Nome e idade | Permitido | Somente leitura (proposta) |
| Retrato e informações narrativas | Permitido | Permitido (proposta) |
| Atributos, perícias, etnia, origem, perfil, talentos, habilidades e nível | Permitido | Somente leitura (proposta) |
| Consultar características derivadas | Permitido | Permitido (proposta) |
| PV, PE e PM atuais; inventário, moedas, durabilidade e condições | Permitido | Permitido (proposta) |
| Anotações pessoais | Permitido | Permitido (proposta) |
| Anotações privadas do mestre e NPCs privados | Permitido | Sem acesso |
| Ajustes autorizados em fichas | Permitido | Conforme autorização explicitamente aprovada |

Detalhamento da proposta (convites, vínculo único, revogação, modelos de ficha, estados e autosave) fica centralizado em [Decisões pendentes](docs/planejamento.md#decisoes-pendentes).

## 10. Tecnologias

Stack prevista, ainda não configurada: Next.js, React, TypeScript, Tailwind CSS, Supabase, PostgreSQL, Vitest, Playwright, GitHub Actions e Vercel. Tecnologias adicionais citadas, sem adoção confirmada: shadcn/ui, Lucide, Zod, ESLint e Prettier. Seleção final e versões dependem de aprovação; detalhes técnicos em [Arquitetura](docs/arquitetura.md).

## 11. Roadmap

1. Documentação e planejamento.
2. Infraestrutura.
3. Autenticação e persistência.
4. Gerenciamento de fichas.
5. Interfaces do mestre e jogador.
6. Testes e publicação.

Sequência, dependências e status operacional em [Planejamento](docs/planejamento.md) e [Backlog](docs/backlog.md). Sem datas ou compromisso de entrega aprovados.

## 12. Documentação complementar

- [Regras do RPG](docs/regras-do-rpg.md) — mecânicas, fórmulas e catálogos autorais.
- [Casos de uso](docs/casos-de-uso.md) — fluxos e rastreabilidade.
- [Arquitetura](docs/arquitetura.md) — estrutura e decisões técnicas.
- [Modelagem de dados](docs/modelagem-de-dados.md) — entidades e persistência.
- [Design e interface](docs/design-e-interface.md) — identidade e experiência.
- [Planejamento](docs/planejamento.md) — etapas, riscos e registro único de decisões pendentes.
- [Backlog](docs/backlog.md) — atividades candidatas e dependências.
- [Plano de testes](docs/plano-de-testes.md) — estratégia e validação.
- [Implantação](docs/implantacao.md) — ambientes e publicação.
- [AGENTS.md](AGENTS.md) — diretrizes permanentes de desenvolvimento.
- [CHANGELOG.md](CHANGELOG.md) — histórico documental.

## 13. Instalação e execução

**Ainda não disponíveis:** a aplicação e a infraestrutura não foram implementadas/configuradas. Não há comandos de instalação ou execução validados. Nenhuma credencial real deve ser registrada no repositório.

## 14. Autoria

Crônicas de Erberus e o Sistema das Crônicas são projetos autorais. A publicação do repositório não concede automaticamente direitos de reprodução, distribuição ou exploração comercial dos conteúdos. Licenciamento de código e conteúdo deverá ser definido pelo responsável pelo projeto.
