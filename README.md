# Crônicas de Erberus — Gerenciador de Personagens

> Aplicação web privada para criação, armazenamento e gerenciamento de fichas de personagens do Sistema das Crônicas.

**Versão:** 0.1.0
**Status:** Em planejamento
**Metodologia:** Desenvolvimento incremental — Kanban

## 1. Apresentação

Crônicas de Erberus é um cenário autoral de RPG de mesa que possui seu próprio conjunto de regras, denominado Sistema das Crônicas.

O projeto consiste no desenvolvimento de uma aplicação web destinada ao gerenciamento das fichas de personagens desse sistema, proporcionando aos jogadores um ambiente digital para consultar e atualizar seus personagens e ao mestre ferramentas para criação, organização e administração das fichas utilizadas em suas campanhas.

A aplicação será desenvolvida especificamente para atender às particularidades mecânicas e narrativas do Sistema das Crônicas.

## 2. Proposta do projeto

O gerenciamento de fichas por meio de documentos individuais, arquivos locais ou fichas físicas dificulta a centralização das informações, a atualização dos recursos dos personagens e a validação das regras de criação.

Além disso, a utilização de plataformas destinadas a outros sistemas de RPG apresenta limitações de compatibilidade com as mecânicas próprias do Sistema das Crônicas.

Como solução, propõe-se o desenvolvimento de uma plataforma web centralizada, responsiva e de acesso restrito, capaz de armazenar fichas de personagens, automatizar cálculos de características derivadas e estabelecer diferentes níveis de acesso para mestres e jogadores.

A aplicação deverá funcionar como uma ferramenta de apoio às sessões de RPG, sem substituir a condução narrativa ou a arbitragem das regras pelo mestre.

## 3. Objetivos

### 3.1. Objetivo geral

Desenvolver uma aplicação web segura, responsiva e de fácil utilização para criação, gerenciamento e visualização de fichas de personagens do Sistema das Crônicas.

### 3.2. Objetivos específicos

- Centralizar o armazenamento das fichas de personagens.
- Facilitar o acesso dos jogadores às informações de seus personagens.
- Disponibilizar ferramentas administrativas para o mestre.
- Automatizar o cálculo das características secundárias dos personagens.
- Validar as regras de criação de personagens.
- Reduzir erros de preenchimento e inconsistências mecânicas.
- Facilitar o gerenciamento de equipamentos, recursos e condições.
- Permitir a criação e organização privada de personagens não jogadores.
- Garantir a segurança e a privacidade das informações.
- Desenvolver uma interface visual coerente com a identidade de Crônicas de Erberus.
- Estabelecer uma arquitetura que permita a evolução da aplicação conforme o sistema de RPG seja expandido.

## 4. Público-alvo

### 4.1. Mestre

Responsável pela administração da aplicação, criação e gerenciamento de personagens, vinculação de fichas aos jogadores e manutenção das informações privadas utilizadas durante as sessões.

### 4.2. Jogador

Usuário responsável por consultar as fichas vinculadas à sua conta e atualizar as informações para as quais possuir autorização.

## 5. Escopo do projeto

### 5.1. Funcionalidades contempladas

- Autenticação de usuários.
- Controle de acesso baseado em papéis e permissões.
- Área exclusiva do mestre.
- Área exclusiva dos jogadores.
- Criação, edição e armazenamento de fichas.
- Salvamento de fichas em rascunho.
- Vinculação de personagens aos jogadores.
- Gerenciamento de personagens não jogadores.
- Upload e armazenamento de retratos.
- Gerenciamento de atributos e perícias.
- Seleção de etnias, origens e perfis.
- Gerenciamento de talentos e habilidades.
- Cálculo de características secundárias.
- Gerenciamento de equipamentos e inventário.
- Controle de recursos e condições.
- Armazenamento de informações narrativas.
- Anotações privadas do mestre.
- Pesquisa e organização de personagens.
- Interface responsiva.

### 5.2. Funcionalidades fora do escopo inicial

- Tabuleiro virtual de RPG (VTT).
- Mapas interativos.
- Movimentação de personagens em mapas.
- Automação completa de combate.
- Rolagem automatizada de dados.
- Controle automatizado de iniciativa.
- Comunicação por voz ou texto.
- Compêndio público do cenário.
- Sincronização contínua com o Obsidian.
- Geração de imagens por inteligência artificial.
- Marketplace de conteúdos.
- Progressão automatizada de personagens.
- Gerenciamento simultâneo de múltiplas campanhas.
- Automação de sistemas de magia.
- Funcionamento integral sem conexão com a internet.

Essas funcionalidades não fazem parte do MVP e poderão ser avaliadas em versões futuras.

## 6. Requisitos funcionais

Os requisitos funcionais descrevem os comportamentos e funcionalidades que a aplicação deverá disponibilizar.

### 6.1. Classificação de prioridades

| Prioridade | Descrição |
|---|---|
| Essencial | Necessário para o funcionamento do MVP. |
| Importante | Relevante para a experiência de utilização, mas não indispensável ao funcionamento básico. |
| Desejável | Funcionalidade complementar, passível de implementação futura. |

### 6.2. Autenticação e usuários

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RF-01 | Autenticação | Permitir que usuários autorizados acessem a aplicação mediante autenticação. | Essencial |
| RF-02 | Encerramento de sessão | Permitir que o usuário encerre sua sessão. | Essencial |
| RF-03 | Papéis de usuário | Identificar e diferenciar usuários com papel de mestre ou jogador. | Essencial |
| RF-04 | Recuperação de senha | Permitir a recuperação segura do acesso à conta. | Essencial |
| RF-05 | Gerenciamento de jogadores | Permitir ao mestre administrar o acesso dos jogadores à aplicação. | Essencial |
| RF-06 | Controle de permissões | Restringir operações e informações conforme o papel e as permissões do usuário. | Essencial |

### 6.3. Gerenciamento de personagens

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RF-07 | Criação de personagens | Permitir ao mestre criar novas fichas de personagens. | Essencial |
| RF-08 | Visualização de personagens | Permitir a consulta das informações completas de uma ficha autorizada. | Essencial |
| RF-09 | Edição de personagens | Permitir a alteração das informações de uma ficha conforme as permissões do usuário. | Essencial |
| RF-10 | Exclusão de personagens | Permitir ao mestre excluir personagens mediante confirmação. | Essencial |
| RF-11 | Vinculação de personagens | Permitir ao mestre vincular ou desvincular personagens de contas de jogadores. | Essencial |
| RF-12 | Salvamento de rascunhos | Permitir armazenar fichas incompletas para conclusão posterior. | Essencial |
| RF-13 | Validação de fichas | Validar as informações obrigatórias e as regras de criação antes da conclusão de uma ficha. | Essencial |
| RF-14 | Duplicação de personagens | Permitir ao mestre criar uma nova ficha a partir de uma ficha existente. | Importante |
| RF-15 | Arquivamento de personagens | Permitir ao mestre arquivar personagens sem excluir suas informações. | Importante |
| RF-16 | Pesquisa e filtragem | Permitir localizar personagens por nome e demais critérios relevantes. | Importante |
| RF-17 | Retrato do personagem | Permitir adicionar, substituir e remover imagens associadas às fichas. | Essencial |

### 6.4. Identidade e informações narrativas

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RF-18 | Identidade | Permitir registrar nome, idade e demais informações de identificação do personagem. | Essencial |
| RF-19 | Aparência | Permitir registrar a descrição física do personagem. | Essencial |
| RF-20 | Histórico | Permitir registrar a história e a procedência do personagem. | Essencial |
| RF-21 | Personalidade | Permitir registrar características comportamentais, motivações e objetivos. | Essencial |
| RF-22 | Crenças e princípios | Permitir registrar crenças religiosas e princípios éticos do personagem. | Essencial |
| RF-23 | Reino de origem | Permitir registrar o reino de formação do personagem. | Essencial |
| RF-24 | Anotações pessoais | Permitir registrar informações complementares sobre o personagem. | Importante |

### 6.5. Características mecânicas

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RF-25 | Atributos | Permitir registrar e validar os dados de Físico, Agilidade, Mente e Alma. | Essencial |
| RF-26 | Perícias | Permitir registrar as perícias e seus respectivos graus de treinamento. | Essencial |
| RF-27 | Especializações | Permitir registrar especializações independentes das perícias Ofício e Artes. | Essencial |
| RF-28 | Etnia | Permitir selecionar a família étnica e a ramificação do personagem. | Essencial |
| RF-29 | Talento étnico | Associar ao personagem o talento correspondente à sua ramificação étnica. | Essencial |
| RF-30 | Origem | Permitir selecionar a origem do personagem. | Essencial |
| RF-31 | Perícias de origem | Permitir selecionar e distribuir as perícias concedidas pela origem. | Essencial |
| RF-32 | Perícias de aprendizado | Permitir distribuir os dados de perícia concedidos pelo atributo Mente. | Essencial |
| RF-33 | Perfil | Permitir selecionar o perfil comportamental do personagem. | Essencial |
| RF-34 | Habilidade de perfil | Associar ao personagem a habilidade correspondente ao perfil selecionado. | Essencial |
| RF-35 | Trilhas de treinamento | Permitir consultar as trilhas de treinamento disponíveis. | Essencial |
| RF-36 | Habilidades de treinamento | Permitir selecionar e registrar as habilidades adquiridas pelo personagem. | Essencial |
| RF-37 | Nível do personagem | Permitir registrar o nível do personagem, sem automatizar sua progressão enquanto as regras estiverem incompletas. | Essencial |
| RF-38 | Características secundárias | Calcular automaticamente as características secundárias cujas fórmulas estejam definidas. | Essencial |
| RF-39 | Atualização de características | Recalcular características derivadas quando suas informações de origem forem alteradas. | Essencial |
| RF-40 | Descrição de habilidades | Disponibilizar as descrições, custos, requisitos e efeitos das habilidades registradas na ficha. | Essencial |

### 6.6. Recursos e condições

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RF-41 | Vitalidade | Exibir o valor máximo e permitir controlar o valor atual de Pontos de Vitalidade (PV). | Essencial |
| RF-42 | Essência | Exibir o valor máximo e permitir controlar o valor atual de Pontos de Essência (PE). | Essencial |
| RF-43 | Moral | Exibir o valor máximo e permitir controlar o valor atual de Pontos de Moral (PM). | Essencial |
| RF-44 | Estado de Moral | Identificar automaticamente o estado de Moral conforme os valores atuais e máximos. | Essencial |
| RF-45 | Defesa Natural | Calcular e exibir a Defesa Natural do personagem. | Essencial |
| RF-46 | Deslocamento | Calcular e exibir o deslocamento natural do personagem. | Essencial |
| RF-47 | Registro de condições | Permitir adicionar e remover condições da ficha. | Essencial |
| RF-48 | Condições progressivas | Permitir registrar e atualizar os níveis das condições que possuem intensidade progressiva. | Essencial |
| RF-49 | Descrição de condições | Exibir os efeitos e informações relevantes das condições registradas. | Essencial |
| RF-50 | Modificadores temporários | Permitir registrar modificadores circunstanciais sem alterar permanentemente os valores naturais do personagem. | Importante |

### 6.7. Equipamentos e inventário

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RF-51 | Catálogo de equipamentos | Disponibilizar os equipamentos definidos pelo Sistema das Crônicas. | Essencial |
| RF-52 | Inventário | Permitir adicionar, remover e atualizar os pertences de um personagem. | Essencial |
| RF-53 | Armas | Exibir dano, tipo de dano, alcance, propriedades e demais informações aplicáveis às armas. | Essencial |
| RF-54 | Armaduras | Exibir Durabilidade, Absorção e Limite de Absorção das armaduras. | Essencial |
| RF-55 | Escudos | Exibir Durabilidade, bônus de Bloqueio e requisitos dos escudos. | Essencial |
| RF-56 | Durabilidade | Permitir controlar a durabilidade atual dos equipamentos que possuam esse recurso. | Essencial |
| RF-57 | Equipamentos ativos | Permitir identificar os equipamentos atualmente utilizados pelo personagem. | Essencial |
| RF-58 | Quantidade de itens | Permitir controlar as quantidades de itens, munições e suprimentos. | Essencial |
| RF-59 | Suprimentos medicinais | Disponibilizar as descrições e efeitos dos suprimentos medicinais registrados no inventário. | Essencial |
| RF-60 | Gerenciamento monetário | Permitir registrar moedas de cobre, prata e ouro. | Essencial |
| RF-61 | Conversão monetária | Calcular valores equivalentes conforme as proporções monetárias do sistema. | Essencial |
| RF-62 | Patrimônio inicial | Controlar o orçamento destinado à aquisição de equipamentos durante a criação do personagem. | Essencial |
| RF-63 | Validação de compras iniciais | Impedir a conclusão de compras que ultrapassem o patrimônio disponível. | Essencial |
| RF-64 | Itens personalizados | Permitir ao mestre registrar equipamentos que não estejam presentes no catálogo padrão. | Importante |

### 6.8. Área do mestre

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RF-65 | Painel do mestre | Disponibilizar uma interface administrativa exclusiva. | Essencial |
| RF-66 | Biblioteca de personagens | Permitir ao mestre consultar e gerenciar as fichas dos jogadores sob sua administração. | Essencial |
| RF-67 | Biblioteca de NPCs | Disponibilizar um espaço privado para armazenar personagens não jogadores. | Essencial |
| RF-68 | Gerenciamento de NPCs | Permitir criar, visualizar, editar e excluir fichas de NPCs. | Essencial |
| RF-69 | Anotações privadas | Permitir registrar informações acessíveis exclusivamente ao mestre. | Essencial |
| RF-70 | Ajustes autorizados | Permitir ao mestre realizar ajustes nas fichas quando previstos pelas regras do RPG ou expressamente autorizados. | Importante |

### 6.9. Área do jogador

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RF-71 | Painel do jogador | Disponibilizar uma área exclusiva para o jogador autenticado. | Essencial |
| RF-72 | Seleção de personagens | Exibir os personagens vinculados à conta do jogador. | Essencial |
| RF-73 | Visualização da ficha | Disponibilizar uma interface organizada para consulta das informações do personagem. | Essencial |
| RF-74 | Atualização autorizada | Permitir que o jogador atualize os campos para os quais possuir autorização. | Essencial |
| RF-75 | Consulta de habilidades | Permitir consultar talentos, habilidades de perfil e habilidades de treinamento. | Essencial |
| RF-76 | Consulta de inventário | Permitir consultar equipamentos, pertences e recursos monetários. | Essencial |

### 6.10. Funcionalidades futuras

| ID | Requisito | Descrição | Prioridade |
|---|---|---|---|
| RF-77 | Exportação de fichas | Permitir exportar fichas em formato apropriado para impressão ou PDF. | Desejável |
| RF-78 | Histórico de alterações | Permitir consultar alterações realizadas nas fichas. | Desejável |
| RF-79 | Progressão de personagens | Automatizar a evolução dos personagens após a definição das regras correspondentes. | Desejável |
| RF-80 | Múltiplas campanhas | Permitir organizar personagens e jogadores em campanhas independentes. | Desejável |

## 7. Requisitos não funcionais

| ID | Categoria | Requisito | Critério de aceitação |
|---|---|---|---|
| RNF-01 | Usabilidade | Interface intuitiva | As operações principais devem possuir controles identificáveis e mensagens compreensíveis. |
| RNF-02 | Responsividade | Compatibilidade com diferentes telas | A aplicação deve funcionar em telas a partir de 360 pixels de largura, sem perda de funcionalidades essenciais. |
| RNF-03 | Desempenho | Tempo de carregamento | As páginas principais devem possuir como meta inicial carregamento em até 3 segundos, em condições de teste documentadas. |
| RNF-04 | Segurança | Autenticação segura | Nenhuma informação privada poderá ser consultada por usuários não autenticados. |
| RNF-05 | Segurança | Autorização | Operações não autorizadas deverão ser rejeitadas no servidor ou banco de dados, independentemente da interface. |
| RNF-06 | Privacidade | Isolamento de dados | Um jogador não poderá acessar fichas, imagens ou informações privadas de outros usuários sem autorização. |
| RNF-07 | Segurança | Proteção de credenciais | Credenciais, chaves administrativas e segredos não deverão ser incluídos no código público ou enviados ao cliente. |
| RNF-08 | Integridade | Validação de dados | Informações deverão ser validadas antes da persistência, inclusive em operações realizadas diretamente contra os serviços da aplicação. |
| RNF-09 | Confiabilidade | Persistência | Informações salvas deverão permanecer disponíveis após encerramento de sessão e recarregamento da aplicação. |
| RNF-10 | Manutenibilidade | Modularização | Regras do RPG, acesso a dados, validações e componentes visuais deverão possuir responsabilidades separadas. |
| RNF-11 | Manutenibilidade | Tipagem | O código deverá utilizar TypeScript com verificação estrita de tipos. |
| RNF-12 | Manutenibilidade | Centralização de regras | Fórmulas e validações mecânicas não deverão ser duplicadas em diferentes componentes. |
| RNF-13 | Compatibilidade | Navegadores | A aplicação deverá funcionar nas versões recentes dos principais navegadores modernos. |
| RNF-14 | Acessibilidade | Navegação acessível | Os componentes deverão possuir identificação adequada, contraste legível, foco visível e suporte à navegação por teclado. |
| RNF-15 | Identidade visual | Consistência estética | A interface deverá seguir as diretrizes estabelecidas no documento de design. |
| RNF-16 | Versionamento | Controle de versões | Código-fonte, documentação e migrations deverão ser versionados por meio do Git. |
| RNF-17 | Testabilidade | Testes automatizados | Fórmulas, validações e operações críticas de autorização deverão possuir testes automatizados. |
| RNF-18 | Recuperabilidade | Backup | Deverá existir um procedimento documentado de exportação, backup e restauração dos dados. |
| RNF-19 | Extensibilidade | Evolução das regras | A arquitetura deverá permitir adicionar conteúdos e modificar regras sem reconstruir integralmente a aplicação. |
| RNF-20 | Implantação | Comunicação segura | O ambiente de produção deverá utilizar HTTPS. |
| RNF-21 | Documentação | Rastreabilidade | Requisitos, regras de negócio, tarefas e testes deverão possuir identificadores que permitam relacioná-los. |
| RNF-22 | Usabilidade | Tratamento de erros | A aplicação deverá informar falhas de validação, carregamento e persistência sem expor informações técnicas sensíveis. |
| RNF-23 | Segurança | Armazenamento de imagens | Uploads deverão possuir validação de formato, tamanho e autorização de acesso. |
| RNF-24 | Portabilidade | Ambiente reproduzível | A configuração do ambiente de desenvolvimento deverá ser documentada. |

## 8. Regras de negócio

As regras mecânicas detalhadas do RPG encontram-se em [Regras do RPG](docs/regras-do-rpg.md).

### 8.1. Usuários e permissões

| ID | Regra |
|---|---|
| RN-01 | Apenas usuários autenticados poderão acessar informações privadas da aplicação. |
| RN-02 | A aplicação deverá distinguir os papéis de mestre e jogador. |
| RN-03 | O jogador somente poderá acessar personagens vinculados à sua conta. |
| RN-04 | O mestre poderá acessar e administrar os personagens sob sua responsabilidade. |
| RN-05 | Personagens não jogadores serão privados por padrão. |
| RN-06 | A criação, exclusão e vinculação de personagens serão operações reservadas ao mestre. |
| RN-07 | Alterações nas características estruturais dos personagens serão reservadas ao mestre, salvo autorização expressamente definida. |
| RN-08 | O jogador somente poderá alterar campos autorizados pela matriz de permissões. |
| RN-09 | Nenhum usuário poderá elevar suas próprias permissões administrativas. |
| RN-10 | Anotações privadas do mestre não poderão ser disponibilizadas aos jogadores, inclusive nas respostas dos serviços da aplicação. |

### 8.2. Criação de personagens

| ID | Regra |
|---|---|
| RN-11 | A criação de personagens deverá seguir as regras documentadas do Sistema das Crônicas. |
| RN-12 | Na criação padrão, os dados d4, d6, d8 e d10 deverão ser distribuídos entre os quatro atributos, utilizando cada dado exatamente uma vez. |
| RN-13 | O talento étnico deverá corresponder à ramificação étnica selecionada. |
| RN-14 | As perícias concedidas pela origem deverão respeitar as opções e os dados estabelecidos pelo RPG. |
| RN-15 | Os dados de perícias de aprendizado deverão respeitar a distribuição determinada pelo atributo Mente. |
| RN-16 | A habilidade de perfil deverá corresponder ao perfil selecionado. |
| RN-17 | Um personagem criado no nível 1 deverá possuir três habilidades de treinamento, conforme as regras vigentes. |
| RN-18 | Uma ficha em rascunho poderá conter informações incompletas. |
| RN-19 | Uma ficha somente poderá ser concluída quando atender às validações obrigatórias aplicáveis. |
| RN-20 | Regras incompletas ou contraditórias não poderão ser resolvidas arbitrariamente pela aplicação. |

### 8.3. Características e recursos

| ID | Regra |
|---|---|
| RN-21 | Características derivadas deverão ser calculadas conforme as fórmulas documentadas. |
| RN-22 | Alterações nos campos de origem deverão atualizar as características dependentes. |
| RN-23 | Os valores atuais de PV, PE e PM deverão permanecer entre zero e seus respectivos valores máximos. |
| RN-24 | O estado de Moral deverá ser determinado pela relação entre os Pontos de Moral atuais e máximos. |
| RN-25 | Os princípios éticos do personagem deverão ser tratados separadamente dos Pontos de Moral. |
| RN-26 | Modificadores temporários não deverão alterar permanentemente as características naturais do personagem. |
| RN-27 | Condições progressivas deverão respeitar os limites de intensidade definidos pelo RPG. |
| RN-28 | A aplicação não deverá executar automaticamente efeitos de combate, condições ou habilidades que estejam fora do escopo do MVP. |

### 8.4. Equipamentos e inventário

| ID | Regra |
|---|---|
| RN-29 | As características dos equipamentos deverão respeitar o catálogo documentado. |
| RN-30 | Quantidades de itens e valores monetários não poderão ser negativos. |
| RN-31 | A conversão monetária deverá respeitar a equivalência de 1 PO = 10 PP = 100 PC. |
| RN-32 | O patrimônio inicial padrão será de 40 PO, podendo ser ajustado pelo mestre. |
| RN-33 | O dinheiro inicial padrão será de 5 PO, podendo ser ajustado pelo mestre. |
| RN-34 | O dinheiro inicial não poderá ser utilizado como patrimônio durante a criação do personagem. |
| RN-35 | O patrimônio não utilizado durante a criação deverá ser descartado após sua conclusão. |
| RN-36 | A durabilidade atual de um equipamento não poderá ultrapassar sua durabilidade máxima. |
| RN-37 | Equipamentos personalizados não deverão alterar automaticamente o catálogo padrão. |

### 8.5. Gerenciamento e integridade

| ID | Regra |
|---|---|
| RN-38 | A duplicação de um personagem deverá gerar uma ficha independente da original. |
| RN-39 | A exclusão de personagens deverá exigir confirmação. |
| RN-40 | Personagens arquivados deverão permanecer armazenados e separados dos personagens ativos. |
| RN-41 | Informações privadas não deverão ser expostas em registros públicos, mensagens de erro ou arquivos do repositório. |
| RN-42 | Alterações nas regras mecânicas deverão ser documentadas antes de sua implementação. |
| RN-43 | Nenhuma mecânica deverá ser importada de outros sistemas de RPG sem autorização do autor. |
| RN-44 | A aplicação deverá preservar a distinção entre informações oficiais do RPG e decisões técnicas de implementação. |

## 9. Matriz de permissões

A matriz abaixo registra as decisões propostas nesta etapa e depende da aprovação do responsável pelo projeto. Todo acesso de jogador limita-se a personagens vinculados à própria conta. Características derivadas serão calculadas conforme as regras do sistema e não editadas diretamente em fichas completas.

| Informação ou operação | Mestre | Jogador |
|---|---|---|
| Criar personagens | Permitido | Proibido |
| Excluir personagens | Permitido | Proibido |
| Duplicar personagens | Permitido | Proibido |
| Arquivar/restaurar personagens | Permitido | Proibido |
| Vincular/desvincular personagens | Permitido | Proibido |
| Consultar personagens de outros jogadores | Permitido | Proibido |
| Alterar nome e idade | Permitido | Somente leitura |
| Alterar retrato, aparência, histórico, personalidade, motivações, objetivos, crenças e princípios éticos | Permitido | Permitido |
| Alterar atributos, perícias, etnia, origem, perfil, talentos, habilidades e nível | Permitido | Somente leitura |
| Consultar características secundárias | Permitido | Permitido |
| Alterar PV, PE e PM atuais | Permitido | Permitido |
| Gerenciar inventário, moedas, durabilidade e condições | Permitido | Permitido |
| Gerenciar anotações pessoais | Permitido | Permitido |
| Gerenciar anotações privadas do mestre e NPCs privados | Permitido | Sem acesso |
| Gerenciar usuários | Permitido | Proibido |

Estas permissões e as propostas abaixo ainda dependem de aprovação. Até lá, não implementar como política definitiva.

## 9.1. Propostas de funcionamento pendentes de aprovação

- **Usuários:** sem cadastro público; o mestre convida jogadores por e-mail, que definem senha após convite; inicialmente haverá um único mestre; um jogador pode ter múltiplos personagens; cada PJ pode estar vinculado a uma conta por vez; jogador não concede permissões administrativas; mestre pode revogar acesso sem excluir fichas.
- **Tipo e modelo:** tipo de personagem (PJ ou NPC) é distinto do modelo de ficha (completa ou simplificada). PJ usa ficha completa. NPC pode usar completa ou simplificada. A simplificada é exclusiva de NPC, não exige todos os campos e admite seleção livre de perícias, habilidades e equipamentos, além de valores secundários manuais quando necessário. Essa proposta não altera regras do RPG.
- **Estados administrativos:** rascunho, ativo e arquivado. Não confundir com condições físicas, estados de Mortalidade ou narrativa. Morte não exclui nem arquiva automaticamente.
- **Mudança de máximo:** preservar recurso atual quando possível; se exceder novo máximo, limitar ao máximo novo. Aumento de máximo não recupera recurso. Fórmula proposta: `valorAtualNovo = min(valorAtualAnterior, valorMaximoNovo)`.
- **Persistência:** salvamento manual durante criação; rascunhos incompletos; autosave de alterações válidas em recursos, condições e inventário durante uso de ficha concluída; indicação de estado de salvamento e erro. A interface só confirma salvamento após confirmação do serviço.

## 9.2. Propostas de requisitos adicionais

As propostas abaixo não recebem IDs RF formais nesta etapa, para preservar a numeração consolidada. Devem ser aprovadas e então incorporadas ao catálogo RF com decisão explícita:

- **RF-P01:** convidar jogador por e-mail, aceitar convite e definir senha; sem cadastro público.
- **RF-P02:** revogar acesso de jogador preservando fichas e vínculos/dados conforme política aprovada.
- **RF-P03:** administrar estado de ficha (rascunho, ativo, arquivado), restaurar arquivada e impedir efeitos automáticos por morte.
- **RF-P04:** NPC usar modelo completo ou simplificado; ficha simplificada permitir entradas livres/manualizadas descritas nesta seção.
- **RF-P05:** autosalvar alterações válidas em fichas concluídas e apresentar estado confirmado/pendente/falha.
- **RF-P06:** recalcular/preservar recursos atuais quando máximos mudarem, conforme a fórmula proposta acima.
- **RF-P07:** bloquear edição direta de característica derivada em ficha completa.
- **RF-P08:** permitir a um jogador vários personagens, mas impedir vínculo simultâneo de um PJ a mais de uma conta.

## 9.3. Propostas de regras de negócio adicionais

As regras seguintes são propostas, não IDs RN aprovados: convite somente pelo mestre; um mestre inicial; revogação de acesso sem exclusão de fichas; PJ vinculado a uma conta por vez; NPC privado; estados administrativos independentes de estados ficcionais; nenhuma transição automática por morte; regra de preservação de recursos máximos descrita acima. A aprovação deve determinar como formalizá-las sem renumerar RN-01 a RN-44.

## 10. Produto mínimo viável — MVP

O MVP corresponde à primeira versão da aplicação capaz de ser utilizada durante uma sessão de RPG.

### 10.1. Entregas essenciais

- Sistema de autenticação.
- Controle de acesso e permissões.
- Área administrativa do mestre.
- Área dos jogadores.
- Criação e edição de fichas.
- Salvamento de rascunhos.
- Vinculação de personagens.
- Biblioteca privada de NPCs.
- Identidade e informações narrativas.
- Atributos e perícias.
- Etnias, origens e perfis.
- Talentos e habilidades.
- Características secundárias calculadas.
- Equipamentos e inventário.
- Recursos monetários.
- Controle de Vitalidade, Essência e Moral.
- Controle de durabilidade.
- Registro de condições.
- Retratos.
- Anotações privadas.
- Interface responsiva.

### 10.2. Critérios de conclusão

O MVP será considerado apto para utilização quando:

- O mestre conseguir criar, editar e armazenar uma ficha válida.
- O mestre conseguir vincular um personagem a um jogador.
- O jogador conseguir autenticar-se e consultar sua ficha.
- Os campos autorizados puderem ser atualizados e persistidos.
- As características secundárias implementadas corresponderem às regras documentadas.
- As informações privadas permanecerem protegidas.
- A aplicação funcionar adequadamente em computadores e dispositivos móveis.
- Os testes críticos de segurança e integridade forem aprovados.
- A aplicação estiver disponível em ambiente de produção.
- Uma sessão experimental de utilização for realizada.

## 11. Tecnologias

### 11.1. Aplicação

| Tecnologia | Finalidade |
|---|---|
| Next.js | Framework para desenvolvimento da aplicação web. |
| React | Construção de interfaces e componentes reutilizáveis. |
| TypeScript | Tipagem estática e organização do código. |
| Tailwind CSS | Estilização e responsividade. |
| shadcn/ui | Base de componentes de interface personalizáveis. |
| Lucide | Biblioteca de ícones. |
| Zod | Definição de esquemas e validação de dados. |

### 11.2. Banco de dados e serviços

| Tecnologia | Finalidade |
|---|---|
| Supabase | Plataforma de serviços de backend. |
| PostgreSQL | Banco de dados relacional. |
| Supabase Auth | Autenticação e gerenciamento de usuários. |
| Supabase Storage | Armazenamento de retratos. |
| Row Level Security (RLS) | Controle de acesso aos registros do banco de dados. |

### 11.3. Testes e qualidade

| Tecnologia | Finalidade |
|---|---|
| Vitest | Testes unitários e de integração. |
| Playwright | Testes de ponta a ponta. |
| ESLint | Análise estática do código. |
| Prettier | Padronização da formatação. |

### 11.4. Desenvolvimento e implantação

| Tecnologia | Finalidade |
|---|---|
| Git | Controle de versões. |
| GitHub | Hospedagem do repositório. |
| GitHub Issues | Gerenciamento de tarefas. |
| GitHub Projects | Acompanhamento do desenvolvimento. |
| GitHub Actions | Integração contínua e verificações automatizadas. |
| Vercel | Hospedagem e implantação da aplicação. |
| OpenCode | Assistência ao desenvolvimento e manutenção do código. |
| Obsidian | Manutenção das regras e documentação original do RPG. |

## 12. Visão geral da arquitetura

A aplicação adotará inicialmente uma arquitetura de monólito modular, utilizando Next.js para integrar as responsabilidades de interface e processamento da aplicação.

| Camada | Responsabilidade |
|---|---|
| Apresentação | Páginas, componentes, formulários e interação com usuários. |
| Aplicação | Casos de uso, operações e coordenação dos fluxos. |
| Domínio | Regras de negócio, fórmulas e validações do RPG. |
| Infraestrutura | Persistência, autenticação, armazenamento e comunicação com serviços externos. |

```mermaid
flowchart TD
    A[Jogador] --> C[Aplicação Next.js]
    B[Mestre] --> C
    C --> D[Interface e componentes]
    D --> E[Serviços da aplicação]
    E --> F[Regras de negócio e domínio]
    E --> G[Infraestrutura Supabase]
    G --> H[PostgreSQL e RLS]
    G --> I[Autenticação]
    G --> J[Armazenamento de imagens]
```

As regras mecânicas deverão permanecer centralizadas e independentes dos componentes visuais, permitindo sua reutilização e validação por testes automatizados. A arquitetura detalhada será especificada em [Arquitetura](docs/arquitetura.md).

## 13. Identidade visual

A aplicação deverá apresentar uma identidade visual inspirada na fantasia medieval de Crônicas de Erberus, conciliando elementos aristocráticos e heráldicos com uma interface contemporânea e funcional.

Diretrizes preliminares: estética medieval minimalista; predominância de tonalidades escuras; ornamentação moderada; hierarquia visual clara; legibilidade mecânica; destaque para retratos; organização modular; adaptação a dispositivos móveis. Definições finais em [Design e Interface](docs/design-e-interface.md).

## 14. Metodologia de desenvolvimento

O projeto seguirá uma abordagem incremental com Kanban, GitHub Issues e GitHub Projects.

| Status | Descrição |
|---|---|
| Backlog | Tarefa identificada, ainda não selecionada para execução. |
| Ready | Tarefa especificada e pronta para desenvolvimento. |
| In Progress | Tarefa em desenvolvimento. |
| Review | Tarefa em revisão técnica. |
| Testing | Tarefa em validação. |
| Done | Tarefa concluída e integrada. |

Cada tarefa deverá possuir identificador, descrição, requisitos relacionados, prioridade, critérios de aceitação, dependências, estimativa e versão de entrega.

### 14.1. Definition of Done

- Critérios de aceitação atendidos.
- Regras de negócio aplicáveis respeitadas.
- Verificações de qualidade e testes pertinentes aprovados.
- Documentação atualizada.
- Sem falhas críticas conhecidas.
- Alterações revisadas e integradas.

## 15. Roadmap

| Versão | Fase | Entregas principais | Status |
|---|---|---|---|
| v0.1.0 | Documentação e planejamento | Requisitos, regras de negócio, casos de uso, arquitetura, modelagem e backlog. | Em andamento |
| v0.2.0 | Infraestrutura | Inicialização do projeto, configuração das ferramentas e ambientes. | Planejado |
| v0.3.0 | Banco de dados e autenticação | Modelagem física, migrations, autenticação e políticas de acesso. | Planejado |
| v0.4.0 | Sistema de fichas | Criação, edição, validação, cálculos, recursos e inventário. | Planejado |
| v0.5.0 | Interfaces | Painéis do mestre e jogador, biblioteca de NPCs e responsividade. | Planejado |
| v1.0.0 | MVP | Validação integrada, testes de aceitação e publicação. | Planejado |

Detalhes em [Planejamento](docs/planejamento.md) e [Backlog](docs/backlog.md).

## 16. Controle de versões

Será utilizado versionamento semântico `MAJOR.MINOR.PATCH`: MAJOR para alterações incompatíveis; MINOR para novas funcionalidades compatíveis; PATCH para correções pontuais.

Convenção: Conventional Commits (`feat`, `fix`, `docs`, `refactor`, `test`, `style`, `chore`, `ci`, `perf`).

## 17. Estrutura documental

- [Arquitetura](docs/arquitetura.md) — estrutura técnica e organização da aplicação.
- [Modelagem de dados](docs/modelagem-de-dados.md) — entidades, relacionamentos e restrições.
- [Casos de uso](docs/casos-de-uso.md) — fluxos de interação.
- [Design e interface](docs/design-e-interface.md) — identidade visual, componentes e layouts.
- [Planejamento](docs/planejamento.md) — fases, entregas, metodologia e riscos.
- [Backlog](docs/backlog.md) — atividades, prioridades e critérios de aceitação.
- [Plano de testes](docs/plano-de-testes.md) — estratégias e cenários de validação.
- [Implantação](docs/implantacao.md) — configuração de ambientes e publicação.
- [Regras do RPG](docs/regras-do-rpg.md) — mecânicas do Sistema das Crônicas.
- [AGENTS.md](AGENTS.md) — diretrizes para agentes de desenvolvimento.
- [CHANGELOG.md](CHANGELOG.md) — histórico de versões e alterações.

## 18. Riscos e restrições

| Risco | Impacto | Estratégia de mitigação |
|---|---|---|
| Alterações frequentes nas regras do RPG | Alto | Centralizar fórmulas e versionar alterações. |
| Mecânicas incompletas ou contraditórias | Alto | Registrar pendências e solicitar definição autoral antes da implementação. |
| Aumento descontrolado do escopo | Alto | Priorizar o MVP e controlar novos requisitos pelo backlog. |
| Falhas de autorização | Alto | Implementar RLS, validações e testes de segurança. |
| Perda de informações | Alto | Estabelecer procedimentos de backup e restauração. |
| Exposição de conteúdos privados | Alto | Separar informações públicas e privadas e restringir acesso. |
| Dependência excessiva de código gerado por IA | Médio | Exigir revisão, documentação e testes automatizados. |
| Limitações dos serviços de hospedagem | Médio | Monitorar consumo e limites dos serviços contratados. |
| Problemas de responsividade | Médio | Validar interfaces móveis desde as primeiras implementações. |
| Complexidade da modelagem | Médio | Utilizar desenvolvimento incremental e separação de responsabilidades. |

## 19. Decisões pendentes

| ID | Decisão |
|---|---|
| DP-01 | Definir o procedimento de criação e convite de contas. |
| DP-02 | Aprovar as permissões de edição dos jogadores. |
| DP-03 | Definir o tratamento de fichas de NPCs que não sigam integralmente as regras de criação de personagens jogadores. |
| DP-04 | Definir o procedimento de alteração dos valores atuais quando um recurso máximo for reduzido. |
| DP-05 | Resolver as pendências mecânicas que interferem na criação de personagens. |
| DP-06 | Definir os formatos e limites de tamanho para retratos. |
| DP-07 | Definir os procedimentos de backup e restauração. |
| DP-08 | Aprovar a identidade visual definitiva. |
| DP-09 | Definir as condições de medição dos requisitos de desempenho. |
| DP-10 | Aprovar a modelagem de dados definitiva. |
| DP-11 | Aprovar convite privado por e-mail, ausência de cadastro público e definição de senha por convite. |
| DP-12 | Aprovar limite inicial de um mestre, múltiplos PJs por jogador, vínculo único e revogação sem exclusão. |
| DP-13 | Aprovar integralmente a matriz de permissões atualizada. |
| DP-14 | Aprovar tipos PJ/NPC e modelos completa/simplificada, especialmente campos livres e características manuais de NPC simplificado. |
| DP-15 | Aprovar estados administrativos e as regras de transição/efeito de arquivamento. |
| DP-16 | Aprovar a política de preservação de PV/PE/PM quando seus máximos mudarem. |
| DP-17 | Aprovar autosave, momento de confirmação e comportamento diante de edições concorrentes ou falha de conexão. |
| DP-18 | Aprovar inclusão e prioridade dos requisitos adicionais RF-P01 a RF-P08. |

Decisões pendentes não deverão ser substituídas por escolhas arbitrárias dos agentes.

## 20. Instalação e execução

A aplicação encontra-se em fase de planejamento. Instruções de instalação de dependências, variáveis de ambiente, execução local, migrations e testes serão disponibilizadas após a inicialização da infraestrutura. Nenhuma credencial real deverá ser incluída neste repositório.

## 21. Status do projeto

O projeto encontra-se na fase de documentação e planejamento.

| Atividade | Status |
|---|---|
| Criação do repositório | Concluído |
| Configuração do OpenCode | Concluído |
| Organização da estrutura documental | Concluído |
| Extração das regras do RPG | Concluído |
| Especificação dos requisitos | Elaborada; revisão e aprovação pendentes |
| Definição das permissões | Proposta documentada; aprovação pendente |
| Especificação dos casos de uso | Em desenvolvimento/revisão |
| Arquitetura detalhada | Pendente |
| Modelagem de dados | Pendente |
| Design e prototipação | Pendente |
| Planejamento detalhado | Pendente |
| Configuração do GitHub Projects | Pendente |
| Implementação | Não iniciada |
| Testes | Não iniciado |
| Implantação | Não iniciada |

## 22. Autoria e propriedade intelectual

Crônicas de Erberus e o Sistema das Crônicas são projetos autorais de RPG de mesa. A disponibilização pública deste repositório não implica autorização automática para reprodução, distribuição ou exploração comercial dos conteúdos autorais nele presentes. As condições de utilização e licenciamento do código-fonte e dos conteúdos do RPG deverão ser estabelecidas pelo responsável pelo projeto.
