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

As regras do RPG ficam fora da lógica automática da aplicação. Usuários informam e editam valores manualmente; listas opcionais apenas ajudam a preencher campos. A stack abaixo foi definida para esta direção, mas não está instalada nem provisionada.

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

## 7. Testes e implantação

Estratégia básica prevista: Vitest para validação de dados isolada; testes de integração para RLS/persistência e negações de acesso; Playwright para login, áreas de mestre/jogador, vínculo, gravação e isolamento. Não são necessários testes de motor de regras inexistente.

Vercel é o destino previsto. Desenvolvimento, preview e produção devem manter credenciais separadas, segredos no ambiente de hospedagem e HTTPS em produção (RNF-15). Detalhes de projeto/ambientes, backup/restauração (DP-07), cenário da meta de desempenho RNF-03 (DP-09) e recuperação ainda precisam de decisão. Sem configuração ou deploy nesta etapa.

## 8. Decisões técnicas realmente necessárias

- **DP-07:** backup e restauração antes de produção.
- **DP-09:** ambiente/condições para medir RNF-03.
- Aplicar/revisar migrations 03, 03.1 e 03.2 no projeto Supabase. O Incremento 04 não adiciona schema nem migration.
- Revisar/aplicar a migration de fichas após conferir o schema e policies no projeto Supabase.
- **DP-22:** definir ambientes e configuração da Vercel/Supabase.
- DP-17 está atendida pelo salvamento manual em uma RPC transacional; não há autosave. DP-21 (versões/pacotes) está definida no `package.json`.

As políticas finais de acesso dependem da matriz proposta no README. Mecânicas pendentes não bloqueiam esse modelo nem o desenvolvimento de persistência para valores manuais.
