# Changelog

Alterações relevantes ficam agrupadas por incremento; a versão publicada é identificada pelo projeto/deploy e o `package.json` mantém a versão de pacote.

## Não lançado

### Documentação

- Criada a estrutura documental inicial e as instruções permanentes para agentes.
- Registrados o escopo conhecido e os pontos ainda pendentes de decisão.
- Reorganizada a especificação principal no `README.md` e renomeados os documentos complementares para a estrutura temática definida.
- Refatorados requisitos e casos de uso para reduzir duplicação, com tabelas de correspondência de identificadores e decisões pendentes centralizadas no planejamento.
- Simplificada a documentação: especificação e regras de negócio consolidadas no README; arquitetura e fluxos essenciais agrupados nos documentos técnicos; mantido o backlog candidato até transferência para GitHub Issues.
- Inicializado Next.js App Router com TypeScript estrito, Tailwind CSS, ESLint, clientes Supabase preparados e telas demonstrativas sem autenticação ou dados reais.
- Incremento 02: autenticação por senha, recuperação/logout, renovação SSR de sessão por Proxy, proteção de rotas por perfil e migration inicial RLS de `profiles`; inclusão do procedimento de primeiro mestre.
- Incremento 03: migrations de fichas e RLS, salvamento transacional, gerenciamento de personagens/NPCs, editor manual de ficha e testes unitários e de integração com opt-in.
- Incremento 03.1: seletores SVG de dados, referências tipadas extraídas do guia, painel de criação, divisão de perícias/habilidades com preservação de registros anteriores, métricas tipográficas e retratos em Storage privado.
- Diagnóstico de retratos: pré-verificação de sessão/vínculo, confirmação da assinatura real do arquivo, feedback seguro e logs técnicos apenas em desenvolvimento.
- Corrigida em migration incremental a qualificação da coluna `storage.objects.name` nas duas expressões da policy de retratos; adicionada regressão estática da migration.
- Incremento 03.2: persistência de características secundárias compatível com `snake_case`, proteção dos valores máximos de PV/PE/PM contra edição por jogador, organização da ficha e referências de economia sem cálculos automáticos.
- Incremento 03.3: catálogos documentados de perícias, origens, perfis e etnias/talentos étnicos, busca de perícias, descrições consultáveis e compatibilidade com nomes legados; reino de formação permanece manual por ausência de lista oficial completa.
- Incremento 03.4: catálogo de sete trilhas e 14 habilidades de treinamento de nível 1, pesquisa e filtros informativos, seleção manual compacta, consulta de descrições/requisitos e persistência por identificadores estáveis sem alteração do schema.
- Incremento 03.5: nove reinos, grupos étnicos separados de etnias selecionáveis, catálogo de Língua Imperial e dialetos Goëdrim/Fanari, e registro manual de idiomas em JSONB com referência de Mente e compatibilidade com fichas legadas.
- Incremento 03.6: catálogos estáticos de equipamentos, armas, armaduras, escudos, serviços e condições integrados ao inventário; preços, desgaste, modificadores e estados continuam registros consultáveis/manuais, sem automação ou alteração do schema.
- Incremento 03.7: ficha reorganizada em Armas, Armaduras e escudos, Inventário e Riquezas, com cartões compactos, busca/filtros, seletor modal por categoria e persistência compatível de categorias personalizadas e registros legados.
- Incremento 03.8: retrato reposicionado no topo da ficha e apresentado em painel responsivo 3:4 com resumo do personagem, visualização ampliada e seleção local antes do primeiro salvamento.
- Incremento 04: painel mestre de jogadores, convites Auth restritos, setup/recuperação de senha, vínculo/transferência/desvinculação de PJs e cartões do jogador com retratos; operações administrativas server-only e acesso revogado por policies/relacionamentos existentes.
- Incremento 04.3: ativação explícita por convite com estado administrativo `pending`/`active`, validação de identidade e conflito de sessão, reenvio seguro por recuperação Auth, status inconsistente para contas legadas e revogação confirmada sem perda de fichas.
- Incremento 04.4: seletores de jogadores pesquisáveis por nome/e-mail com status, edição administrativa de nome de exibição, atualização do cache entre painéis e validação reforçada do salvamento do jogador; trigger incremental protege campos de ficha controlados pelo mestre sem relaxar RLS.
- Incremento 04.4.1: restaurada a edição manual de PV/PE/PM atuais e máximos, Reino de formação, Moral e Modificadores para o próprio jogador; migration corretiva neutraliza o trigger restritivo mantendo RLS e propriedade por vínculo.
- Incremento 05: removidos avisos e rotas demonstrativas, aprimorados painéis e estados vazios, adicionados cartões responsivos para fichas administrativas, foco e alvos de toque mais claros, além de confirmação de saída com alterações pendentes e bloqueio de salvamento duplicado.
- Incremento 05.1: editor do jogador permite edição integral da ficha PJ vinculada; a RPC salva nome, idade e mecânicas, enquanto policy e trigger limitam updates à própria ficha e preservam vínculo, tipo, estado, criador e ID.
- Incremento 05.2: callback SSR diagnostica parâmetros sem registrar valores sensíveis, aceita PKCE code e TokenHash via `verifyOtp`, apresenta erros de links inválidos/expirados e templates de convite/recuperação usam callbacks TokenHash independentes do navegador de origem.
- Incremento 06: auditoria estática de fronteiras de autorização e dependências; documentação atualizada para matriz de edição integral, callback TokenHash, setup de integração isolado, consultas SQL read-only, concorrência, backup/restore Free e limitações de prontidão. Nenhuma migration ou mudança de produto; RLS remota, testes Supabase e restore continuam pendentes de validação isolada/manual.
- Incremento 06.1: adicionada concorrência otimista monotônica e atômica à RPC de salvamento, bump de versão para alterações relacionadas, conflito explícito com preservação local, migration incremental e testes de regressão para conflitos, revogação Auth e segurança do contrato. Adicionados script de confirmação para integração isolada e consultas SQL read-only de produção; nenhuma operação remota foi executada.
- Incremento 06.2: scripts protegidos para aplicar migrations e preparar/limpar contas fictícias via `.env.test.local`; aplicada a migration 16 no projeto isolado para resolver erro de coluna ambígua na RPC; corrigidas asserções de RLS/RPC dos testes; 15 integrações passaram e contas/fixtures de teste foram removidas. Nenhuma alteração em produção ou na Vercel.
- Incremento 06.3: reproduzido localmente o histórico sem migration 12; revisão responsiva autenticada em 45 combinações sem overflow; backup/restore fictício de `public` e cinco objetos Storage validado com hashes em PostgreSQL temporário. Relatório read-only de produção comparado às migrations 01–14; ledger ausente tratado como esperado e RLS de Storage confirmado pelo responsável. Documentados backup privado, rollout coordenado das migrations 15/16, recuperação e comandos GitHub seguros; nenhuma operação em produção.
- Incremento 06.5: retratos podem ser selecionados, arrastados, colados ou carregados por URL HTTP/HTTPS. Todos usam o mesmo processamento no navegador: entrada até 20 MB, resize proporcional até 2048 px, WebP preferido com qualidade adaptativa ao limite de 5 MB e transparência preservada. CORS é respeitado sem proxy; feedback por etapa e erros claros; sem mudança em RLS, Vercel ou schema.
- Registrado em `docs/regras-do-rpg.md` o guia de criação de personagem fornecido pelo responsável, sem alterar a abordagem manual do aplicativo.
