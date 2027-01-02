# Arquitetura e modelo de dados

## 1. Arquitetura geral

Aplicação privada de pequeno porte como um único projeto Next.js com **App Router**. Next.js/React atendem páginas e operações de aplicação; Supabase fornece autenticação, PostgreSQL e Storage. Não há motor de regras, servidor independente ou catálogo mecânico necessário.

```mermaid
flowchart LR
  U[Mestre ou jogador] --> W[Next.js App Router]
  W --> A[Supabase Auth]
  W --> D[PostgreSQL com RLS]
  W --> S[Supabase Storage privado]
```

As regras do RPG ficam fora da lógica automática da aplicação. Usuários informam e editam valores manualmente; listas opcionais apenas ajudam a preencher campos. Esta é a stack instalada e publicada; versões completas ficam no `package.json` e lockfile.

| Camada | Tecnologia/responsabilidade |
|---|---|
| Interface e rotas | Next.js App Router, React e TypeScript. |
| Estilos | Tailwind CSS. |
| Identidade | Supabase Auth. |
| Persistência | PostgreSQL via Supabase; políticas RLS obrigatórias para dados privados. |
| Retratos | Supabase Storage privado com controle de acesso. |
| Hospedagem | Vercel. |

## 2. Estrutura de diretórios proposta

Organização pequena, sem camadas abstratas ou serviços próprios além do necessário:

```text
src/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (mestre)/page.tsx
│   ├── (mestre)/personagens/page.tsx
│   ├── (mestre)/personagens/[id]/page.tsx
│   ├── (jogador)/page.tsx
│   ├── (jogador)/personagens/page.tsx
│   ├── (jogador)/personagens/[id]/page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/          # componentes compartilhados de interface
└── lib/
    ├── supabase/        # clientes de servidor/navegador, se necessários
    └── validation/      # validação de formato e integridade, não de mecânicas
```

Estrutura atual em `src/`: rotas App Router para áreas do mestre/jogador e fichas, componentes `auth/`, `ficha/`, `layout/` e `ui/`, e módulos `lib/auth/`, `lib/characters/`, `lib/supabase/` e `lib/validation/`. Os testes de validação ficam em `src/lib/validation`; integração Supabase fica opt-in em `tests/integration/`. Não há diretórios `domain`/`engine` nem servidor independente.

## 3. Modelo de dados

O schema inicial de fichas está versionado em `supabase/migrations/20261227160000_characters_and_sheet_data.sql`; retratos e correção da policy Storage estão nas migrations `20261227170000_character_portraits.sql` e `20261227180000_fix_character_portraits_rls.sql`. A migration `20261227190000_protect_character_resource_maxima.sql` é histórica; a correção `20261228130000_restore_player_owned_field_edits.sql` neutraliza as restrições antigas. `profiles` e autenticação são tratados pela migration anterior.

| Entidade | Conteúdo e razão de existir |
|---|---|
| `profiles` | Uma linha por usuário autenticado, referenciando `auth.users`; papel mestre/jogador. Necessária para distinguir papéis sem duplicar credenciais. |
| `characters` | Identidade (nome/idade), tipo PJ/NPC, criador, vínculo opcional, estado e `mechanical_data` JSONB manual. Não há catálogo, concessões nem verificações de compatibilidade. |
| `character_player_data` | Narrativa e campos de texto próprios para recursos atuais/máximos/moedas/modificadores manuais. Separada da ficha estrutural, 1:1, para autorizar ao jogador somente esses dados vinculados. |
| `character_items` | Itens múltiplos por personagem com nome, detalhes, quantidade, ativo e durabilidade manuais; sem catálogo ou limites mecânicos. |
| `character_conditions` | Condições múltiplas com nome, intensidade e detalhes manuais; sem aplicação automática de efeitos. |
| `gm_notes` | Notas privadas com personagem, autor e conteúdo em tabela separada; RLS nega acesso a jogadores. |

O painel apresenta nome e e-mail disponíveis em `auth.users.user_metadata`/`auth.users.email`, consultados somente pelo servidor com a chave administrativa. Não foi adicionada coluna ou tabela de jogadores. O nome de exibição do convite é metadado de Auth; o papel continua em `profiles` e é criado como `jogador` pelo trigger existente.

Campos narrativos conhecidos (aparência, histórico, personalidade, motivações, objetivos, crenças e princípios) cabem em `character_player_data`; identidade e vínculo ficam em `characters`. Valores mecânicos variáveis e sem esquema autoral completo ficam juntos em um objeto manual, não em relações de concessão. Inventário e anotações privadas são relacionados por terem cardinalidade/privacidade próprias. Nenhum tipo, valor de regra ou atributo calculado é presumido.

### Diagrama entidade-relacionamento

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : identifica
  PROFILES ||--o{ CHARACTERS : cria
  PROFILES o|--o{ CHARACTERS : jogador_vinculado
  CHARACTERS ||--o| CHARACTER_PLAYER_DATA : complementa
  CHARACTERS ||--o{ CHARACTER_ITEMS : contem
  CHARACTERS ||--o{ CHARACTER_CONDITIONS : registra
  CHARACTERS ||--o{ GM_NOTES : possui_privadas
```

`mechanical_data` aceita somente objeto JSON estruturalmente válido; seu conteúdo continua manual. A migration restringe tipo PJ/NPC, estado e vínculo de PJ, sem impor regras de RPG. Exclusão confirmada remove dados relacionados via FK cascade. O retrato é um objeto Storage privado, com uma chave estável por personagem.

## 4. Autenticação e autorização

- Supabase Auth autentica; `profiles` guarda o papel, não senha/token.
- RLS é a barreira do banco, não apenas a navegação da interface.
- Mestre acessa fichas de seu escopo; jogador lê somente personagem cujo vínculo corresponde ao próprio `auth.uid()`.
- O jogador pode preencher e editar integralmente a ficha PJ vinculada. Tipo, estado administrativo, ID, criador e vínculo permanecem sob controle do mestre; ações de ciclo de vida e administração também.
- `gm_notes` não tem política de leitura/escrita para jogador. Não enviar notas privadas ao cliente, nem mesmo filtradas pela interface.
- Jogador não pode alterar seu papel. Convite, status Auth e revogação usam o Supabase Auth Admin exclusivamente em módulos/ações de servidor, depois de `requireRole("mestre")`; a chave `SUPABASE_SERVICE_ROLE_KEY` não é enviada ao navegador. Consultas de `profiles` usam o cliente SSR autenticado do mestre e as policies existentes.
- Convites aceitos validam `token_hash`/tipo pelo callback, conferem a identidade da sessão e o perfil `jogador`; eventual sessão anterior de outro usuário é substituída somente depois da validação do token e sinalizada na tela. A configuração inicial atualiza a conta Auth existente, não cria outra conta.
- `auth.users.app_metadata.erberus_account_status` registra `pending`/`active`; `erberus_activated_at` guarda o instante de ativação. Depois da validação do token pelo callback, `erberus_activation_verified_at` fornece evidência server-side, limitada a uma hora, exigida além da sessão pela página/ação. Ausência/valor inesperado é `inconsistent`, nunca inferido como ativo por `email_confirmed_at`. É metadado administrativo do Auth, sem migration de banco.
- Para conta legada sem marcador, `invited_at` presente e `last_sign_in_at` ausente é exibido como `awaiting-activation`; outros casos sem status explícito ficam `inconsistent`. A interface não modifica esses estados.
- Reenvio para conta pendente/inconsistente usa o endpoint suportado de recuperação do Auth com callback para ativação, sem apagar/recriar usuário. Para contas ativas o mesmo endpoint usa o callback normal de redefinição.
- Revogação confirma perfil jogador por SSR/RLS, confirma o usuário Auth, remove pelo Admin API e consulta novamente para confirmar remoção. A FK remove o perfil e define `characters.player_id` como `NULL`; fichas/dados continuam presentes.

O RLS de linhas não resolve sozinho permissões por coluna. A policy de UPDATE de `characters` só aceita PJs já vinculados ao `auth.uid()` com papel `jogador`; um trigger preserva ID, criador, vínculo, tipo, estado e criação, mas deixa nome, idade e `mechanical_data` editáveis. As policies separadas de player data, itens e condições mantêm o escopo na ficha própria; `gm_notes` e Storage de outros personagens continuam privados. Listagem Auth, convite e operações administrativas usam `SUPABASE_SERVICE_ROLE_KEY` exclusivamente no servidor, após checagem de papel mestre.

### Políticas RLS conceituais

| Tabela/recurso | Mestre | Jogador |
|---|---|---|
| `profiles` | Administrar contas conforme papel aprovado. | Ler o próprio perfil; não alterar o próprio papel. |
| `characters` | Controle integral. | Ler/atualizar somente PJ vinculado; trigger preserva ID, criador, vínculo, tipo e estado. Nome, idade e `mechanical_data` são editáveis. |
| `character_player_data`, `character_items`, `character_conditions` | Ler/alterar fichas autorizadas. | Ler/alterar somente linhas cuja ficha esteja vinculada à própria conta, e apenas conforme matriz aprovada. |
| `gm_notes` | Acesso autorizado ao conteúdo privado. | Sem política de leitura ou escrita. |
| Storage de retratos | Acesso conforme ficha autorizada. | Somente objeto de ficha vinculada e permitido; bucket não público. |

As políticas verificam o vínculo no banco, não confiam em um `character_id` da interface. A role também é verificada no servidor pela consulta autenticada a `profiles` antes das ações. Desvinculação/transferência altera apenas `characters.player_id`; requisições novas do antigo jogador deixam de satisfazer as policies de characters, player data, items, conditions e Storage. URLs assinadas já emitidas permanecem válidas até expirar; novas emissões usam validade de cinco minutos.

O salvamento do jogador passa por uma Server Action SSR que confirma papel, vínculo e tipo PJ antes de chamar a RPC transacional `save_character_bundle` com nome, idade, `mechanical_data`, player data, itens e condições. A RPC continua `SECURITY INVOKER`, sem uso de `service_role`. A migration `20261228140000_allow_linked_player_full_sheet_edits.sql` restaura a edição dos máximos de recursos, adiciona UPDATE limitado ao PJ vinculado e preserva os campos administrativos pelo trigger. A migration `20261228120000_protect_player_character_fields.sql` é supersedida pela `20261228130000_restore_player_owned_field_edits.sql`; a migration 05.1 vem depois delas.

## 5. Armazenamento de imagens

Retratos usam o bucket privado `character-portraits`, limitado a 5 MB e JPEG/PNG/WebP. A entrada pode vir de seleção local, Drag and Drop de arquivos/outra aba, imagem colada com Ctrl+V/Cmd+V ou URL direta HTTP/HTTPS. Todas passam por `processPortraitImage` no navegador; não há proxy. URLs externas dependem de CORS, usam `fetch` sem credenciais, têm tamanho limitado durante leitura e validam protocolo, MIME e assinatura. O navegador aceita seleção até 20 MB, decodifica sem ampliar imagens pequenas, limita proporcionalmente o maior lado a 2048 px e preserva transparência. Converte preferencialmente para WebP com qualidade inicial 90%, reduzindo qualidade/dimensões se necessário para caber no bucket. O original nunca vai ao servidor: o arquivo processado segue diretamente ao Storage; Server Actions recebem apenas id/path. Assim o limite padrão de 1 MB do corpo de Server Actions e limites de request da Vercel não se aplicam à imagem. A migration do bucket permanece 5 MB e não foi alterada. `character_player_data.portrait_path` só aceita a chave `<character_id>/portrait`, sem guardar URL pública. Storage RLS permite acesso ao mestre e ao jogador vinculado ao PJ. Ao remover/excluir, a aplicação mantém o fluxo existente de autorização e limpeza.

## 6. Estratégia de validação

Validar somente integridade, segurança e autorização:

- tipos/estrutura esperados, presença de identificadores e integridade referencial;
- autenticação, papel, vínculo e autorização de cada operação no banco;
- assinatura JPEG/PNG/WebP, seleção até 20 MB, processamento/compactação cliente até 5 MB e autorização do upload pelo bucket/RLS;
- gravação confirmada antes de apresentar estado como salvo.

Não validar compatibilidade entre etnia, origem, perfil, perícias, talentos ou habilidades. Não conceder conteúdos automaticamente, calcular derivados, aplicar limites mecânicos, progressão, combate ou efeitos de condição. Valores de ficha e recursos são dados manuais; dados JSONB podem receber validação estrutural sem validação mecânica.

## 7. Testes, verificação e implantação

Comandos locais na raiz: `npm.cmd ci`, `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test`, `npm.cmd audit --audit-level=low` e `npm.cmd run build`. Vitest inclui unitários/interação de componentes e integração opt-in do Supabase; Playwright e CI automatizado não estão configurados. Não contar casos ignorados como integração validada.

Vercel hospeda a aplicação. Mantenha chaves e variáveis por ambiente; apenas URL/publishable key possuem prefixo `NEXT_PUBLIC`, service role somente no servidor. Mudanças em templates Auth, allowlist de redirect, SMTP e variáveis Vercel são manuais e não são alteradas pelo deploy do código. Callback deve apontar para `/auth/callback`; templates montam `RedirectTo` com o `TokenHash` na query. Segredos não devem ser copiados para issues, logs, backups públicos ou este repositório.

## 8. Decisões técnicas e pendências

- DP-07 possui procedimento manual documentado abaixo; cópia e restauração real ainda precisam ser testadas.
- DP-09 (meta de desempenho) não foi medida com carga representativa.
- Verificar estado remoto das migrations/policies/triggers/grants com as consultas somente leitura abaixo; não inferir estado de produção pelo diretório local.
- DP-22: separar ambientes e segredos em Supabase/Vercel; produção está publicada, mas validação remota deste incremento não foi feita.
- Salvamento manual em RPC transacional não evita last-write-wins; proposta de concorrência está abaixo.

As políticas finais devem corresponder à matriz atual do README: o jogador pode editar o conteúdo integral da própria ficha PJ vinculada, mas não identidade administrativa, vínculo, ciclo de vida ou conteúdo de terceiros.

## 9. Testes de integração isolados

1. Crie um projeto Supabase separado e descartável, sem copiar dados, usuários, retratos ou chaves de produção. Supabase local via CLI também serve se configurado com Auth, PostgreSQL e Storage.
2. Preencha `.env.test.local` com URL/ref, keys e connection string exclusivamente de teste. Scripts validam que ref da URL/connection string coincide com o ref de teste e difere do ref de produção.
3. Execute `powershell -ExecutionPolicy Bypass -File scripts/check-test-apis.ps1`; Auth health, rota Data API e leitura Auth Admin devem retornar sucesso antes de preparar contas.
4. Em banco novo, execute `powershell -ExecutionPolicy Bypass -File scripts/apply-test-migrations.ps1`. O script usa `psql` com senha em variável de processo, exige banco de aplicação vazio, aplica as dez migrations em ordem, cada uma com transação e ledger. Em projeto de teste que já tem exatamente as migrations 01–15, use `scripts/apply-test-followup-migration.ps1` para aplicar somente a 16; o script recusa qualquer outro histórico e não reaplica migrations.
5. Execute `node scripts/prepare-supabase-test-accounts.mjs`. Cria/ajusta três contas confirmadas via Auth Admin, sem enviar e-mail, e define um mestre/dois jogadores apenas no projeto de teste.
Configure as variáveis abaixo somente em `.env.test.local`, nunca no repositório. Publishable e service role devem pertencer ao projeto descartável.

```text
CRONICAS_ALLOW_SUPABASE_INTEGRATION_TESTS=YES_USE_DEDICATED_TEST_PROJECT
SUPABASE_TEST_URL=<URL do projeto descartável>
SUPABASE_TEST_PUBLISHABLE_KEY=<chave pública do projeto descartável>
SUPABASE_TEST_SERVICE_ROLE_KEY=<chave service role exclusiva do projeto descartável>
SUPABASE_TEST_DB_URL=<connection string exclusiva do projeto descartável>
SUPABASE_TEST_MASTER_EMAIL=<email sintético do mestre>
SUPABASE_TEST_MASTER_PASSWORD=<senha exclusiva de teste>
SUPABASE_TEST_PLAYER_EMAIL=<email sintético do jogador>
SUPABASE_TEST_PLAYER_PASSWORD=<senha exclusiva de teste>
SUPABASE_TEST_SECOND_PLAYER_EMAIL=<email sintético do segundo jogador>
SUPABASE_TEST_SECOND_PLAYER_PASSWORD=<senha exclusiva do segundo jogador>
SUPABASE_TEST_PROJECT_REF=<ref correspondente à URL>
SUPABASE_PRODUCTION_PROJECT_REF=<ref de produção obrigatório para o bloqueio>
```

Execute `powershell -ExecutionPolicy Bypass -File scripts/test-supabase-integration.ps1`. O script valida variáveis, URL/ref, exige o ref de produção para comparação, recusa qualquer igualdade e exige digitação do ref de teste e confirmação destrutiva. Os testes criam fixtures UUID e um usuário Auth descartável para revogação, e tentam limpar em `finally`/`afterAll`. Depois, `node scripts/cleanup-supabase-test-accounts.mjs` remove personagens `integration-%`, todos os objetos do bucket privado de teste e as três contas configuradas; aborta se houver personagens com outros nomes.

Supabase local via CLI requer Docker, que não estava disponível nesta execução. A CLI 3.8.0 foi obtida via `npx` sem alteração de dependências e `psql` local foi usado para o banco remoto de teste. A service role do projeto descartável é exigida para preparar contas e a fixture de revogação; nunca use essa chave em produção ou navegador.

Estado da execução do Incremento 06.2: as dez migrations foram aplicadas e registradas no ledger de `cronicas-web-test`; o preflight confirmou schema de aplicação vazio antes da primeira aplicação. Após corrigir a URL base, Auth, Data API e Auth Admin responderam com sucesso. A primeira integração encontrou SQLSTATE `42702`: os output variables `character_id`/`version` da RPC conflitavam com colunas não qualificadas. A nova migration `20261228160000_fix_character_concurrency_rpc_ambiguity.sql` instala `#variable_conflict use_column` sem alterar dados. Migration 16 foi aplicada uma única vez, e os 15 testes de integração passaram. Depois executei o cleanup: três personagens fictícios, seis objetos de Storage e as três contas de teste foram removidos. Nenhuma operação foi feita em produção.

Validação da história de produção sem migration 12: `scripts/validate-migrations-without-12.ps1` cria um PostgreSQL 18 temporário com stubs mínimos de Auth/Storage, aplica migrations 01–11 e 13–16 e executa uma criação RPC de mestre e uma edição autenticada de jogador, incluindo CAS/version bump. O smoke test passou. Isso valida a composição SQL/RLS/RPC, mas não substitui os serviços gerenciados de Auth/Storage; o Supabase hospedado de teste foi validado na sequência completa, que inclui 12.

Revisão visual autenticada com Chromium/Playwright: 45 combinações de nove páginas/rotas e larguras **360, 390, 768, 1024 e 1440 px**. Não houve overflow horizontal. Campo privado de notas presente no editor mestre e ausente no editor jogador. Capturas ficaram em diretório temporário privado fora do repositório; Playwright foi usado sem adicionar dependência ao projeto.

Validação do Incremento v1.0.1: Chromium/Playwright em harness local temporário com `isMobile`/`hasTouch` nos viewports **320, 360, 375, 390, 414, 768, 1024 e 1440 px**, além de paisagem **844×390**. Para o seletor de perícias, toque na primeira abertura expôs 35 opções do catálogo completo; pesquisa, limpeza, seleção por toque, teclado e reabertura foram exercitadas. O filtro contextual de aprendizado continua removendo somente a perícia que já consta em origem. O modal de equipamentos rolou e aceitou seleção por toque. Não houve overflow horizontal nem erros de página. As rotas públicas foram verificadas nas oito larguras. No seletor em andamento, o limite de 18rem deixava cerca de cinco linhas visíveis apesar de haver mais opções roláveis, reproduzindo o sintoma visual; isso não prova a causa exata na versão publicada, que usava `datalist` nativo. Catálogos grandes agora usam combobox próprio com contagem e pesquisa isolada. A validação autenticada isolada passou os **15 testes de integração Supabase** e verificou criação/edição de mestre, edição/salvamento e persistência pelo jogador, alternância de fichas, conflito de concorrência, acesso negado, primeira abertura com 35 perícias, filtro contextual com 34, pesquisa, seleção por toque/teclado e inserção/substituição de retrato. O teste também revelou que o guard de alterações não salvas podia chamar `history.back()` ao salvar e desfazer a navegação da ficha criada; foi corrigido e coberto por regressão. A suíte completa posterior passou **131 testes; 15 integrações continuam opt-in e são ignoradas sem ativação**. Typecheck, lint, auditorias npm (zero vulnerabilidades), build isolado e `git diff --check` passaram. Os fixtures/objetos criados e as três contas fictícias preparadas foram removidos; verificação final encontrou zero contas e zero personagens `integration-%`. WebKit/Safari e dispositivos físicos não estavam disponíveis. O harness e servidor ficaram em diretório temporário, sem dependência ou rota de teste persistente no projeto.

## 10. Verificação read-only do banco

Execute uma única instrução em [`auditoria-banco-producao.sql`](auditoria-banco-producao.sql) no SQL Editor do projeto correto. Ela retorna uma única célula JSON estruturada com tabelas/colunas/RLS, policies, privilégios efetivos de `anon`/`authenticated`/`service_role`, funções/RPCs e modos de segurança, triggers, constraints/FKs, índices, bucket/policies Storage, RLS de `storage.objects` e ledger opcional. Não retorna dados de contas/fichas e não faz escrita. O ledger ausente é informado dentro do JSON; as definições efetivas seguem sendo a fonte principal porque SQL foi aplicado manualmente.

## 11. Concorrência e integridade

O editor exige salvamento explícito, avisa sobre alterações pendentes e bloqueia envios duplicados na interface. Migration `20261228150000_add_character_optimistic_concurrency.sql` adiciona `characters.version integer not null default 1`, bump atômico em atualizações da ficha e triggers em dados relacionados. A RPC `save_character_bundle` agora recebe `p_expected_version`, condicionalmente atualiza/valida a linha e retorna `character_id` + versão final na mesma transação. Versão antiga, ausente ou incompatível gera `40001` e rollback integral. Chamadas sem o novo argumento recebem o default inválido, falham sem gravar; criação exige marcador `0`, edição existente exige versão positiva. O servidor converte conflito em mensagem explícita; o formulário preserva alterações locais até o usuário confirmar descarte e reload. Edição de retrato isolada não incrementa a versão do conteúdo porque a RPC da ficha não altera `portrait_path`.

Preservação de zeros e campos vazios é coberta por testes unitários e integração opt-in. Dados relacionados usam FKs/cascade; revogar perfil deixa `player_id` nulo sem apagar ficha. Retratos são substituídos na chave estável, e limpeza por ação administrativa trata erro de Storage antes de limpar a referência. URLs assinadas emitidas continuam válidas até expiração (cinco minutos), mesmo após desvinculação; novas solicitações são bloqueadas pela policy. Operações diretas autorizadas sobre linhas relacionadas também avançam a versão-pai por trigger, para que salvamentos posteriores carreguem o token mais recente.

## 12. Backup e recuperação

No Supabase Free, trate backup como manual/best-effort; confira limites atuais no Dashboard. Faça exports frequentes para armazenamento privado, criptografado e fora do GitHub. Dump SQL de `public` não recupera contas/sessões/configurações gerenciadas de Auth nem bytes de Storage.

### PostgreSQL e retratos

`scripts/backup-supabase.ps1 -EnvironmentFile <arquivo-local> -BackupDirectory <diretório-privado>` usa `pg_dump` custom no schema `public`, baixa recursivamente `character-portraits` por API e verifica SHA-256. Valida origem/ref, pede confirmação, recusa destinos dentro do repositório e usa senha PostgreSQL somente em variável de processo. Para uma operação futura autorizada, `.env.backup.local` (ignorado pelo Git) usa `SUPABASE_BACKUP_URL`, `SUPABASE_BACKUP_PROJECT_REF`, `SUPABASE_BACKUP_SERVICE_ROLE_KEY`, `SUPABASE_BACKUP_DB_URL` e `SUPABASE_PRODUCTION_PROJECT_REF`. Não crie/obtenha credenciais de produção sem autorização explícita.

O backup de Storage contém bytes do bucket privado e preserva paths relativos. Não torne o bucket público; paths/metadados no dump SQL não substituem os objetos.

`scripts/verify-private-backup.ps1` gera/verifica manifestos com caminhos relativos, bytes e SHA-256 sem exibir conteúdo. Recusa diretórios dentro do repositório. As regras `.gitignore` são defesa complementar, não substituem armazenamento privado.

### Restauração

1. Crie projeto Supabase de recuperação e restaure o dump conforme o formato da exportação. Dump público não restaura usuários Auth, senhas, sessões, configuração Auth nem bytes Storage.
2. Restaure objetos ao bucket privado mantendo paths `<character_id>/portrait`; valide paths do banco contra arquivos restaurados. Sem os bytes, a imagem não é recuperável só pelo registro SQL.
3. Recrie/invite usuários Auth e exija novas senhas. Reconfigure manualmente allowlist de redirects, templates Invite user/Reset password e SMTP. Reconcilie perfis e fichas antes de liberar acesso.
4. Clone o commit conhecido do GitHub e publique pela Vercel. Reconfigure domínios/ambientes e injete as variáveis/segredos pelos painéis; não os recupere de logs ou backups públicos.
5. Rode typecheck, lint, testes, audit e build; valide Auth, RLS, fichas e retratos no projeto restaurado isolado. Só então planeje troca de tráfego. Não aplique migrations como parte automática de restore.

Com fixtures sintéticas do projeto de teste, executei `scripts/backup-supabase.ps1`, verifiquei o dump custom e cinco objetos Storage, e restaurei as linhas públicas com `scripts/verify-local-backup-restore.ps1` num PostgreSQL local temporário. As contagens SQL corresponderam e os cinco arquivos restaurados tiveram hashes iguais. Um primeiro restore integral de DDL encontrou o parâmetro Supabase/PostgreSQL `pg_attver`, não aceito pelo PostgreSQL local; o teste foi ajustado para recriar schema via migrations e restaurar apenas dados. Isso valida a restauração local de `public` e cópia dos bytes, não a recriação de usuários/configuração Auth nem upload de volta a um bucket Supabase.

## 13. Limitações e prontidão v1.0.0

### Resultado da auditoria read-only de produção

Com base no CSV fornecido pelo responsável e na confirmação complementar de RLS em `storage.objects`, os seis objetos públicos esperados existem com RLS habilitado; policies de perfis, mestre, jogador, notas e retratos correspondem às migrations 01–14; constraints/FKs/índices e bucket privado correspondem ao schema atual. `anon` não tem privilégios nas tabelas públicas; embora tenha grants de tabela em `storage.objects`, a confirmação de RLS habilitado faz as policies ativas serem aplicadas. `service_role` possui `BYPASSRLS` e deve permanecer server-only. O ledger ausente é esperado para o histórico manual.

Também é esperado no estado anterior ao deploy que `characters.version`, os triggers de versionamento e o RPC de sete argumentos ainda estejam ausentes: migrations 15/16 não foram aplicadas. Nenhuma divergência inesperada nos objetos cobertos pelo relatório foi identificada. Essa comparação usou o relatório salvo; não foi feita nova conexão remota. O primeiro CSV não continha o estado RLS de Storage; a confirmação complementar do responsável resolveu essa lacuna.

### Comandos de revisão e publicação no GitHub

Executar localmente, antes de stage:

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd audit --audit-level=low
git diff --check
```

Os arquivos permitidos para este commit são explicitamente:

```powershell
git add README.md CHANGELOG.md docs/arquitetura.md docs/auditoria-banco-producao.sql scripts/validate-audit-json.ps1 tests/integration/production-database-audit.test.ts
git diff --cached --check
git diff --cached --name-only
git status --short
git commit -m "Incremento 06.3 — preparação da publicação 1.0.0"
git push origin main
```

Antes do commit, confirmar que `.env.test.local`, `.env.backup.local`, relatórios CSV privados, dumps, diretórios de backup e capturas temporárias não aparecem no stage. Os dois `.env` são ignorados; não usar `git add -f` nem `git add -A` para esta publicação.

- O banco de produção não foi consultado nem modificado; estado remoto de migrations/policies/grants/triggers permanece pendente de auditoria read-only.
- Os 15 testes de integração hospedados passaram no projeto de teste; na suíte padrão continuam opt-in e aparecem como skipped sem a flag/env de integração.
- Restore foi ensaiado com fixtures fictícias localmente; Auth/configuração e restauração Storage em outro projeto Supabase ainda não foram testados.
- Revisão visual autenticada executada nas cinco larguras requeridas sem overflow; não há teste de carga/performance representativo.
- A sequência sem migration 12 foi validada em PostgreSQL local com stubs mínimos de Auth/Storage, não numa segunda instância Supabase hospedada.
- Supabase Free não oferece backup automático incluído; mantenha cópias externas privadas e teste Auth/Storage separadamente.

Os incrementos 06.1/06.2 estão validados em ambiente isolado; v1.0.0 ainda depende de backup autorizado, auditoria read-only da produção, aplicação aprovada das migrations 15/16, deploy coordenado e smoke tests de produção.

### Ordem de ações manuais para liberação

1. Gerar e validar backup privado de banco e Storage, somente com credenciais de produção autorizadas; armazenar fora do GitHub.
2. Testar restauração do dump/objetos em projeto ou PostgreSQL isolado e validar Auth/configuração separadamente.
3. Executar somente `SELECT` de `auditoria-banco-producao.sql` no SQL Editor de produção; comparar objetos efetivos, não apenas ledger.
4. Com backup e janela aprovados, aplicar 15 e depois 16; não aplicar 12. A migration 16 pressupõe a RPC versionada da 15.
5. Publicar a nova aplicação somente após ambas as migrations. A versão anterior falha de forma fechada ao salvar durante a mudança; não restaurar código antigo esperando a RPC antiga.
6. Fazer smoke tests de login, ficha própria, notas, Storage e conflito concorrente com contas aprovadas, sem operações destrutivas em produção.
7. Se o código falhar, rollback da Vercel é rollback somente de código; não desfaz migrations. Recuperação do banco é um procedimento separado de restore a partir de backup testado, nunca `down` automático destas migrations.
8. Revisar logs e integridade read-only e então avaliar release v1.0.0.
