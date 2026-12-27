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

É uma proposta de organização, não uma estrutura já criada. Adicionar páginas conforme fluxos aprovados; evitar diretórios `domain`, `engine` ou serviços independentes sem necessidade concreta.

## 3. Modelo de dados

Modelo conceitual enxuto. Os nomes/colunas abaixo são propostas; não constituem schema aprovado nem autorização para criar migrations.

| Entidade | Conteúdo e razão de existir |
|---|---|
| `profiles` | Uma linha por usuário autenticado, referenciando `auth.users`; papel mestre/jogador. Necessária para distinguir papéis sem duplicar credenciais. |
| `characters` | Identidade mínima (nome/idade), tipo PJ/NPC, criador, vínculo opcional ao jogador e estado administrativo, se aprovados. Guarda `mechanical_data` manual (candidato JSONB) para atributos, perícias, talentos, habilidades e características derivadas; não há tabelas de catálogo nem validações de combinação. |
| `character_player_data` | Conteúdo narrativo editável autorizado, valores atuais de recursos inseridos manualmente e referência ao objeto do retrato. Separação da ficha estrutural facilita conceder escrita apenas aos campos aprovados para jogador. Pode ser 1:1 com personagem. |
| `character_items` | Itens de inventário são múltiplos por personagem e precisam de operações/quantidades individuais. Nome, detalhes, quantidade, ativo e durabilidade (se aplicável) são dados manuais; sem catálogo ou concessão automática. Não impor limites mecânicos no banco. |
| `character_conditions` | Condições são registros múltiplos, anotados manualmente com intensidade/detalhes se necessários; sem aplicação de efeitos ou progressão automatizada. Pode ser embutida em dados da ficha se não exigir operação individual. |
| `gm_notes` | Notas privadas (personagem, autor e conteúdo) em tabela separada para que RLS negue leitura a jogadores mesmo quando acessam a ficha vinculada. |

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

`mechanical_data` e a forma/estrutura de `character_player_data` precisam de decisão de esquema. Se o tipo/modelo de ficha ou os estados de personagem não forem aprovados, não os transformar em enum/constraint. A política de exclusão também precisa definir o destino de registros relacionados; não presumir cascata.

## 4. Autenticação e autorização

- Supabase Auth autentica; `profiles` guarda o papel, não senha/token.
- RLS é a barreira do banco, não apenas a navegação da interface.
- Mestre acessa fichas de seu escopo; jogador lê somente personagem cujo vínculo corresponde ao próprio `auth.uid()`.
- Alterações estruturais e mecânicas ficam restritas ao mestre conforme a matriz do README. Escritas de jogador limitam-se a dados permitidos e personagens vinculados.
- `gm_notes` não tem política de leitura/escrita para jogador. Não enviar notas privadas ao cliente, nem mesmo filtradas pela interface.
- Jogador não pode alterar seu papel. Administração de papel e escrita de mestre exigem políticas/fluxo seguro; nenhuma chave administrativa pode ir ao navegador.
- Revogação, convites, quantidade de mestres e permissão campo a campo continuam sujeitas às decisões do README. Implementar RLS em conformidade após aprovação.

O RLS de linhas não resolve sozinho permissões por coluna. A separação entre `characters` e `character_player_data` reduz esse risco; ainda será necessário definir políticas de escrita e garantir que jogadores não alterem campos estruturais via acesso direto ao Supabase.

### Políticas RLS conceituais

| Tabela/recurso | Mestre | Jogador |
|---|---|---|
| `profiles` | Administrar contas conforme papel aprovado. | Ler o próprio perfil; não alterar o próprio papel. |
| `characters` | Ler e administrar fichas do escopo aprovado. | Ler somente linhas em que `player_id = auth.uid()`; sem escrita em campos estruturais. |
| `character_player_data`, `character_items`, `character_conditions` | Ler/alterar fichas autorizadas. | Ler/alterar somente linhas cuja ficha esteja vinculada à própria conta, e apenas conforme matriz aprovada. |
| `gm_notes` | Acesso autorizado ao conteúdo privado. | Sem política de leitura ou escrita. |
| Storage de retratos | Acesso conforme ficha autorizada. | Somente objeto de ficha vinculada e permitido; bucket não público. |

As políticas devem verificar o vínculo no banco, não confiar em um `character_id` fornecido pela interface. Escrever dados de jogador em tabelas separadas permite restringir atualizações diretas sem criar uma camada de autorização duplicada. A policy exata depende das decisões do README; essa descrição é arquitetura proposta, não migration.

## 5. Armazenamento de imagens

Retratos usam Supabase Storage em bucket privado; a ficha armazena uma referência/identificador de objeto, não URL pública permanente. Acesso ao objeto deve seguir o mesmo vínculo/permissão da ficha. Formatos, tamanho máximo, retenção, nome/path e limpeza após exclusão ainda não estão definidos (DP-06); não criar bucket ou policy nesta etapa.

## 6. Estratégia de validação

Validar somente integridade, segurança e autorização:

- tipos/estrutura esperados, presença de identificadores e integridade referencial;
- autenticação, papel, vínculo e autorização de cada operação no banco;
- formato/tamanho/acesso de uploads conforme política que vier a ser aprovada;
- gravação confirmada antes de apresentar estado como salvo.

Não validar compatibilidade entre etnia, origem, perfil, perícias, talentos ou habilidades. Não conceder conteúdos automaticamente, calcular derivados, aplicar limites mecânicos, progressão, combate ou efeitos de condição. Valores de ficha e recursos são dados manuais; dados JSONB podem receber validação estrutural sem validação mecânica.

## 7. Testes e implantação

Estratégia básica prevista: Vitest para validação de dados isolada; testes de integração para RLS/persistência e negações de acesso; Playwright para login, áreas de mestre/jogador, vínculo, gravação e isolamento. Não são necessários testes de motor de regras inexistente.

Vercel é o destino previsto. Desenvolvimento, preview e produção devem manter credenciais separadas, segredos no ambiente de hospedagem e HTTPS em produção (RNF-15). Detalhes de projeto/ambientes, backup/restauração (DP-07), cenário da meta de desempenho RNF-03 (DP-09) e recuperação ainda precisam de decisão. Sem configuração ou deploy nesta etapa.

## 8. Decisões técnicas realmente necessárias

- **DP-06:** tipos/limite de tamanho de retrato, retenção e política de Storage.
- **DP-07:** backup e restauração antes de produção.
- **DP-09:** ambiente/condições para medir RNF-03.
- **DP-10:** aprovar relações/campos finais e comportamento de exclusão no modelo.
- **DP-17:** escolher salvamento manual/autosave e tratamento de concorrência; não confirmar gravação antes de resposta do banco.
- **DP-21:** fixar versões e pacotes da stack definida (não reconsiderar a stack sem solicitação).
- **DP-22:** definir ambientes e configuração da Vercel/Supabase.
- **DP-23:** aprovar representação dos valores manuais (colunas tipadas versus JSONB) e estrutura mínima de registros livres. Recomendação: JSONB restrito a dados mecânicos variáveis, com validação estrutural; manter texto narrativo e relações realmente multivaloradas em campos/tabelas simples.

As políticas finais de acesso dependem da matriz proposta no README. Mecânicas pendentes não bloqueiam esse modelo nem o desenvolvimento de persistência para valores manuais.
