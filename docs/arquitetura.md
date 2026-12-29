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

Retratos usam o bucket privado `character-portraits`; são aceitos JPEG, PNG e WebP até 5 MB. `character_player_data.portrait_path` só aceita a chave `<character_id>/portrait`, sem guardar URL pública. Storage RLS permite acesso ao mestre e ao jogador vinculado ao PJ. A aplicação substitui no mesmo objeto; ao remover/excluir, remove o objeto antes de limpar/excluir a referência, preservando o arquivo se a remoção Storage falhar. As migrations 03.1 corrigem a policy e mantêm a autorização do bucket.

## 6. Estratégia de validação

Validar somente integridade, segurança e autorização:

- tipos/estrutura esperados, presença de identificadores e integridade referencial;
- autenticação, papel, vínculo e autorização de cada operação no banco;
- formato, limite de 5 MB e autorização de upload (regras do bucket e validação na interface);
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
4. Defina as variáveis abaixo apenas no ambiente local, nunca no repositório. A chave deve ser publishable/anon do projeto descartável.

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

Execute `powershell -ExecutionPolicy Bypass -File scripts/test-supabase-integration.ps1`. O script valida variáveis, URL/ref, exige o ref de produção para comparação, recusa qualquer igualdade e exige digitação do ref de teste e confirmação destrutiva. Os testes criam fixtures UUID e um usuário Auth descartável para revogação, e tentam limpar os dados em `finally`/`afterAll`; uma interrupção pode deixar registros. Após os testes, `node scripts/cleanup-supabase-test-accounts.mjs` remove somente personagens `integration-%`, retratos correspondentes e as três contas configuradas; aborta se encontrar personagens com outros nomes.

Supabase local via CLI requer Docker, que não estava disponível nesta execução. A CLI 3.8.0 foi obtida via `npx` sem alteração de dependências e `psql` local foi usado para o banco remoto de teste. A service role do projeto descartável é exigida para preparar contas e a fixture de revogação; nunca use essa chave em produção ou navegador.

Estado da execução do Incremento 06.2: as dez migrations foram aplicadas e registradas no ledger de `cronicas-web-test`; o preflight confirmou schema de aplicação vazio antes da primeira aplicação. Após corrigir a URL base, Auth, Data API e Auth Admin responderam com sucesso. A primeira integração encontrou SQLSTATE `42702`: os output variables `character_id`/`version` da RPC conflitavam com colunas não qualificadas. A nova migration `20261228160000_fix_character_concurrency_rpc_ambiguity.sql` instala `#variable_conflict use_column` sem alterar dados. Migration 16 foi aplicada uma única vez, e os 15 testes de integração passaram. Depois executei o cleanup: zero personagens residuais e remoção das três contas fictícias. Nenhuma operação foi feita em produção.

## 10. Verificação read-only do banco

Use os blocos independentes em [`auditoria-banco-producao.sql`](auditoria-banco-producao.sql) no SQL Editor do projeto correto. Todos são `SELECT`; não execute nenhuma migration ou operação de escrita. O arquivo verifica tabelas/colunas/RLS, policies, privilégios efetivos de `anon`/`authenticated`/`service_role`, funções/RPCs e modos de segurança, triggers ativos, constraints/FKs/ações de exclusão, índices, bucket/policy Storage e ledger opcional. Nenhuma consulta retorna dados de contas ou fichas. O ledger pode não refletir as migrations 13/14 executadas manualmente; priorize as definições efetivas.

## 11. Concorrência e integridade

O editor exige salvamento explícito, avisa sobre alterações pendentes e bloqueia envios duplicados na interface. Migration `20261228150000_add_character_optimistic_concurrency.sql` adiciona `characters.version integer not null default 1`, bump atômico em atualizações da ficha e triggers em dados relacionados. A RPC `save_character_bundle` agora recebe `p_expected_version`, condicionalmente atualiza/valida a linha e retorna `character_id` + versão final na mesma transação. Versão antiga, ausente ou incompatível gera `40001` e rollback integral. Chamadas sem o novo argumento recebem o default inválido, falham sem gravar; criação exige marcador `0`, edição existente exige versão positiva. O servidor converte conflito em mensagem explícita; o formulário preserva alterações locais até o usuário confirmar descarte e reload. Edição de retrato isolada não incrementa a versão do conteúdo porque a RPC da ficha não altera `portrait_path`.

Preservação de zeros e campos vazios é coberta por testes unitários e integração opt-in. Dados relacionados usam FKs/cascade; revogar perfil deixa `player_id` nulo sem apagar ficha. Retratos são substituídos na chave estável, e limpeza por ação administrativa trata erro de Storage antes de limpar a referência. URLs assinadas emitidas continuam válidas até expiração (cinco minutos), mesmo após desvinculação; novas solicitações são bloqueadas pela policy. Operações diretas autorizadas sobre linhas relacionadas também avançam a versão-pai por trigger, para que salvamentos posteriores carreguem o token mais recente.

## 12. Backup e recuperação

No Supabase Free, trate backup como manual/best-effort; confira limites atuais no Dashboard. A documentação oficial informa backups diários automáticos para Pro/Team/Enterprise. Faça exports frequentes para armazenamento privado, criptografado e fora do GitHub; teste restauração em projeto separado. `supabase db dump` não exporta schemas gerenciados de Auth/Storage, e dump SQL não contém bytes dos objetos.

### PostgreSQL e retratos

Use CLI Supabase atual autenticada: `supabase db dump --linked --file <caminho-privado>` conforme as opções da versão, ou `pg_dump` com connection string do Dashboard guardada em secret manager/variável privada. Não coloque URL com senha em histórico de shell. Restrinja e criptografe o dump, valide tamanho/hash e mantenha cópias em locais separados.

Para o bucket privado `character-portraits`, a CLI atual documenta cópia recursiva experimental. Após confirmar a versão/flags e projeto ativo, use `supabase storage cp --experimental --recursive --linked ss:///character-portraits <diretório-privado>`. Primeiro liste objetos e confirme quantidade/tamanho. Não torne o bucket público. O backup de paths/metadados não substitui os bytes.

Depois de guardar o dump e os arquivos fora da raiz do repositório, gere e confira manifestos com `powershell -ExecutionPolicy Bypass -File scripts/verify-private-backup.ps1 -BackupDirectory <diretório-privado>` e depois `... -Verify`. O script recusa diretórios dentro do repositório, grava somente caminhos relativos, bytes e SHA-256 e não lê/exibe conteúdo. `.gitignore` também ignora diretórios de backup e extensões comuns, como proteção complementar; não substitui armazenamento privado.

### Restauração

1. Crie projeto Supabase de recuperação e restaure o dump conforme o formato da exportação. Dump público não restaura usuários Auth, senhas, sessões, configuração Auth nem bytes Storage.
2. Restaure objetos ao bucket privado mantendo paths `<character_id>/portrait`; valide paths do banco contra arquivos restaurados. Sem os bytes, a imagem não é recuperável só pelo registro SQL.
3. Recrie/invite usuários Auth e exija novas senhas. Reconfigure manualmente allowlist de redirects, templates Invite user/Reset password e SMTP. Reconcilie perfis e fichas antes de liberar acesso.
4. Clone o commit conhecido do GitHub e publique pela Vercel. Reconfigure domínios/ambientes e injete as variáveis/segredos pelos painéis; não os recupere de logs ou backups públicos.
5. Rode typecheck, lint, testes, audit e build; valide Auth, RLS, fichas e retratos no projeto restaurado isolado. Só então planeje troca de tráfego. Não aplique migrations como parte automática de restore.

## 13. Limitações e prontidão v1.0.0

- O banco real não foi consultado nesta auditoria; estado de migrations, triggers, grants e policies remotos permanece não verificado.
- O projeto isolado e variáveis de integração não estão disponíveis nesta sessão; testes Supabase foram ignorados. Docker e Supabase CLI também não estavam disponíveis.
- Testes de revogação Auth, corrida CAS e transferência foram preparados, mas não executados contra PostgreSQL/Supabase real.
- A ferramenta de navegador só permitiu viewport atual de 800 px; home/login sem autenticação foram verificados e não apresentaram overflow nesse viewport. Editor autenticado e larguras 360/390/768/1024/Desktop ainda precisam revisão visual.
- Não há teste de carga/performance representativo. Controle de concorrência CAS está implementado no código/migration, mas requer aplicação e validação no banco isolado.
- Sem backup automático no Free; restore de Auth/configuração/Storage exige passos separados e ainda não foi ensaiado.

Assim, a base local está tecnicamente saudável, mas v1.0.0 ainda depende de aplicação manual da migration 15 no ambiente aprovado, integração Supabase isolada, revisão read-only de produção, revisão visual completa e teste real de restauração. Não declarar concluída antes dessas pendências.

### Ordem de ações manuais para liberação

1. Em projeto Supabase descartável, aplique a sequência completa até `20261228150000` e execute `scripts/test-supabase-integration.ps1` com as credenciais sintéticas; confirme que os testes de revogação e corrida concorrente não foram ignorados.
2. Gere e valide um backup privado de banco e objetos; faça restauração apenas em outro projeto isolado. Nunca no projeto de produção.
3. No SQL Editor de produção, execute e salve os resultados dos blocos read-only de `auditoria-banco-producao.sql`. Compare definitions, não apenas migration ledger. Nenhum resultado foi obtido automaticamente nesta execução.
4. Com backup validado, janela curta e autorização explícita do operador, aplique em ordem `20261228150000_add_character_optimistic_concurrency.sql` e `20261228160000_fix_character_concurrency_rpc_ambiguity.sql` em produção. Não aplique retroativamente a migration 12. A 15 adiciona versão/contrato CAS; a 16 corrige a resolução de nomes da RPC.
5. Publique logo em seguida o deploy com este contrato RPC. Durante a janela entre migrations e deploy, versão antiga não grava e a nova aplicação ainda não deve receber tráfego; o default da RPC rejeita chamadas antigas sem versão, sem persistir. Depois do deploy, confirme carregamento e salvamento autorizado com contas de teste aprovadas, conflito entre duas sessões, segurança de notas/Storage e logs sanitizados.
6. Faça revisão visual autenticada nas larguras 360, 390, 768, 1024 e desktop. Só depois de validação integrada e restore ensaiado decidir o tag/release v1.0.0.
