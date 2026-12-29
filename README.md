# Crônicas de Erberus — Gerenciador de Personagens

> Aplicação web privada para gerenciamento de fichas de personagens do Sistema das Crônicas.

**Versão:** 0.1.0 · **Status:** publicada e em consolidação para v1.0.0 · **Metodologia:** desenvolvimento incremental

## 1. Apresentação

Crônicas de Erberus é um cenário autoral de RPG de mesa com regras próprias, o Sistema das Crônicas. O projeto propõe uma aplicação web para que mestre e jogadores gerenciem fichas usadas nas sessões, sem substituir a condução narrativa ou a arbitragem do mestre.

## 2. Proposta

Centralizar fichas em um espaço privado e compatível com o Sistema das Crônicas, apoiando a criação, consulta e atualização autorizada de personagens.

## 3. Objetivos

- Oferecer ao mestre ferramentas para administrar usuários, fichas e NPCs privados.
- Permitir que jogadores consultem e atualizem informações autorizadas de seus personagens.
- Validar integridade e permissões, mantendo o preenchimento e a aplicação das regras sob responsabilidade do mestre e dos jogadores.
- Proteger informações privadas e manter a aplicação simples e evolutiva.

## 4. Escopo

### MVP

Autenticação e permissões; áreas de mestre e jogador; criação, edição e visualização manual de fichas; rascunhos e validação de integridade; vínculo de personagens; informações narrativas; atributos, perícias e opções mecânicas preenchidos manualmente; recursos, condições, equipamentos e inventário; retratos; notas privadas do mestre; biblioteca privada de NPCs; interface responsiva. Os valores são inseridos/editados manualmente pelo usuário autorizado.

Não há motor de regras nem criação automatizada. Listas predefinidas, se aprovadas, são sugestões para preenchimento e não impõem compatibilidade. Ficha simplificada de NPC, salvamento automático e algumas permissões permanecem propostas até aprovação. Pendências mecânicas não bloqueiam o desenvolvimento de campos manuais.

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
| RF-07 | Mestre criar e gerenciar fichas por preenchimento manual: editar, salvar rascunho, duplicar, arquivar/restaurar e excluir com confirmação. | Essencial; duplicação e arquivamento importantes |
| RF-08 | Usuário consultar ficha completa à qual tenha acesso. | Essencial |
| RF-09 | Mestre vincular e desvincular personagem de conta de jogador. | Essencial |
| RF-10 | Validar formato e integridade dos dados, permissões e vínculos; persistir alterações e confirmar gravação somente após resposta do serviço. Não validar compatibilidade mecânica. | Essencial |
| RF-11 | Pesquisar e filtrar personagens por nome e critérios disponíveis. | Importante |
| RF-12 | Adicionar, substituir e remover retrato, respeitando validação e autorização. | Essencial |
| RF-13 | Registrar identidade, aparência, histórico, personalidade, motivações, objetivos, crenças, princípios, origem narrativa e anotações pessoais. | Essencial |
| RF-14 | Registrar manualmente atributos, perícias, graus, especializações, talentos e habilidades, sem concessões ou associações automáticas. | Essencial |
| RF-15 | Registrar etnia, origem, perfil, trilhas e demais opções; listas podem sugerir valores, sem validar compatibilidade mecânica. | Essencial |
| RF-16 | Exibir e permitir edição manual de características derivadas, incluindo Defesa Natural e deslocamento; não calcular nem recalcular automaticamente. | Essencial |
| RF-17 | Registrar e atualizar manualmente valores atuais/máximos de PV, PE e PM, Moral, condições e modificadores, sem aplicar efeitos ou limites mecânicos automaticamente. | Essencial; modificadores importantes |
| RF-18 | Registrar manualmente equipamentos, inventário, quantidades, equipamentos ativos, durabilidade, suprimentos e moedas; listas são auxiliares, não dependências. | Essencial; itens personalizados importantes |
| RF-19 | Disponibilizar área do mestre para gerenciar jogadores, fichas, biblioteca privada de NPCs e anotações privadas; ajustes somente quando autorizados. | Essencial |
| RF-20 | Disponibilizar área do jogador para listar fichas vinculadas, consultar conteúdo e atualizar somente campos autorizados. | Essencial |
| RF-21 | Futuramente, considerar exportação, histórico e múltiplas campanhas. Progressão automatizada, combate e motor de regras não fazem parte da aplicação. | Desejável/futuro; não MVP |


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
| RNF-10 | Manutenibilidade e extensibilidade | Separar interface, persistência e validação de integridade; usar TypeScript estrito e permitir evoluir campos sem criar um motor de regras. |
| RNF-11 | Acessibilidade | Identificação adequada, contraste legível, foco visível e navegação por teclado. |
| RNF-12 | Identidade visual | Interface consistente com as diretrizes em [Design e interface](docs/design-e-interface.md). |
| RNF-13 | Versionamento, rastreabilidade e portabilidade | Versionar código/documentos/migrations e relacionar requisitos, regras, tarefas e testes por IDs; documentar ambiente reproduzível. |
| RNF-14 | Testabilidade | Validações de dados, permissões e operações críticas possuem testes automatizados; não são necessários testes de mecânicas automatizadas inexistentes. |
| RNF-15 | Implantação | Produção utiliza HTTPS. |

## 7. Regras de negócio e permissões

### Regras

| ID | Regra consolidada |
|---|---|
| RN-01 | Somente usuários autenticados acessam informações privadas. |
| RN-02 | A aplicação distingue mestre e jogador; jogador não eleva as próprias permissões (antigo RN-09). |
| RN-03 | Jogador acessa somente personagens vinculados à própria conta. |
| RN-04 | Mestre administra integralmente as fichas e operações da mesa; jogador edita o conteúdo completo somente dos PJs vinculados à própria conta, conforme a matriz. |
| RN-05 | NPC é privado por padrão. |
| RN-06 | Criar, excluir e vincular personagens são operações do mestre. |
| RN-07 | O jogador não altera ID, criador, vínculo, tipo ou estado administrativo; os demais campos da própria ficha vinculada são preenchidos manualmente conforme a matriz (antigo RN-08). |
| RN-10 | Anotações privadas do mestre não são disponibilizadas ao jogador, inclusive em respostas de serviços. |
| RN-11 | A aplicação armazena valores informados manualmente; aplicação e arbitragem das regras pertencem ao mestre e aos jogadores. Não inferir mecânicas (antigos RN-12 a RN-17 e RN-20). |
| RN-12 | Rascunho pode ser incompleto; validação de conclusão verifica integridade dos dados, não compatibilidade mecânica. |
| RN-13 | Características, inclusive derivadas, são valores informados/editados manualmente; não calcular ou recalcular automaticamente (antigo RN-22). |
| RN-14 | Validar tipo/formato e acesso de recursos, condições, durabilidade e modificadores; não aplicar limites, efeitos ou transições mecânicas automaticamente. |
| RN-15 | Não automatizar efeitos de combate fora do escopo. |
| RN-16 | Listas de equipamentos e opções são auxiliares; valores e itens podem ser informados sem dependência de catálogo ou associação mecânica rígida (antigos RN-29 e RN-37). |
| RN-17 | Duplicação cria ficha independente. |
| RN-18 | Exclusão exige confirmação. |
| RN-19 | Arquivamento preserva a ficha e a separa das ativas. |
| RN-20 | Dados privados não são expostos em logs, erros ou arquivos públicos. |

Mecânicas, valores, fórmulas, conversão monetária, catálogos e distinções próprias do RPG são mantidos exclusivamente em [`docs/regras-do-rpg.md`](docs/regras-do-rpg.md), sem reprodução aqui. RN-31 a RN-35, RN-25 e as regras de criação transferem-se para essa fonte; RN-42 a RN-44 são diretrizes/govenança em `AGENTS.md` e na governança do documento do RPG, não regras funcionais.

### Matriz de permissões

Esta é a referência central de acesso implementada. Todo acesso de jogador se limita a PJs vinculados à sua conta; o jogador pode preencher e editar a própria ficha integralmente, sem administrar a conta ou o vínculo.

| Operação/informação | Mestre | Jogador |
|---|---|---|
| Criar, excluir, duplicar, arquivar/restaurar, vincular/desvincular fichas | Permitido | Proibido |
| Consultar fichas de outros jogadores e gerenciar usuários | Permitido | Proibido |
| Nome e idade | Permitido | Permitido na própria ficha |
| Retrato e conteúdo narrativo | Permitido | Permitido |
| Reino de formação, Moral e modificadores mecânicos | Permitido | Permitido |
| Etnia, origem, atributos, perícias, idiomas, talentos, perfil, habilidades, nível e derivados | Permitido | Permitido na própria ficha |
| PV/PE/PM atuais e máximos; inventário, moedas, durabilidade e condições | Permitido | Permitido na própria ficha |
| Anotações pessoais | Permitido | Permitido |
| Anotações privadas do mestre e NPCs privados | Permitido | Sem acesso |
| Tipo, estado, criador e vínculo da ficha; funções e operações administrativas | Permitido | Somente leitura/proibido |

### Decisões funcionais pendentes

- **DP-01/11:** implementados cadastro público desabilitado, convite de jogador por e-mail pelo mestre, callback de confirmação e definição de senha pelo convidado.
- **DP-02/13:** matriz desta seção aplicada; jogadores editam a ficha própria, mas não administram contas, vínculos, ciclo de vida ou campos de identidade administrativa.
- **DP-12:** um mestre inicial, múltiplos PJs por jogador, um vínculo por PJ e revogação de acesso implementados. Revogar remove a conta Auth/perfil e desvincula, sem excluir, fichas e dados.
- **DP-03/14:** aprovar ficha completa para PJ e modelo simplificado exclusivo para NPC, inclusive campos livres e derivados manuais; não altera regras do RPG.
- **DP-15:** aprovar estados administrativos rascunho/ativo/arquivado e transições; morte não altera estado automaticamente.
- **DP-04/16:** proposta antiga de ajustar automaticamente recursos máximos não se aplica ao escopo manual; os valores serão digitados/editados sem recálculo. DP-16 é referência histórica consolidada em DP-04.
- **DP-17:** aprovar salvamento manual de rascunhos e autosave de alterações válidas de recursos, condições e inventário em fichas concluídas; mostrar sucesso somente após confirmação do serviço.
- **DP-19/20:** definir efeitos/retensão da exclusão e campos copiados na duplicação.
- **DP-18:** propostas RF-P antigas não são requisitos formais; as que contradizem o escopo manual não serão carregadas como funcionalidades.

DP-05 registra regras mecânicas pendentes em [`docs/regras-do-rpg.md`](docs/regras-do-rpg.md). DP-06, DP-07, DP-09, DP-10, DP-21, DP-22 e DP-23 estão em [`docs/arquitetura.md`](docs/arquitetura.md); DP-08 (identidade visual) está em [`docs/design-e-interface.md`](docs/design-e-interface.md).

## 8. Tecnologias

Stack instalada e publicada: Next.js 16.5.3, React 19.3.1, TypeScript 5.9, Tailwind CSS 4.3, Supabase SSR/JavaScript, PostgreSQL, Vitest 5, ESLint 9 e Vercel. Playwright e GitHub Actions não estão configurados. Não há dependência de shadcn/ui, Zod ou Prettier. Versões exatas e comandos estão em `package.json`/`package-lock.json`; detalhes operacionais em [Arquitetura](docs/arquitetura.md).

## 9. Roadmap

1. Consolidar segurança, documentação, backups e validação isolada antes da versão estável.
2. Manter regras, catálogos e experiência existentes; não adicionar escopo de VTT/campanhas.
3. Liberar v1.0.0 somente após as verificações remotas e manuais listadas na arquitetura.

O backlog candidato em [`docs/backlog.md`](docs/backlog.md) é histórico e não representa funcionalidades aprovadas para este incremento.

## 10. Documentação complementar

- [Regras do RPG](docs/regras-do-rpg.md): referência autoral de regras e mecânicas.
- [Arquitetura](docs/arquitetura.md): stack, estrutura, dados, segurança, testes e implantação.
- [Auditoria read-only de produção](docs/auditoria-banco-producao.sql): uma consulta SELECT que retorna a auditoria consolidada em JSON sem conteúdo de contas/fichas.
- [Design e interface](docs/design-e-interface.md): visual, telas, navegação e fluxos essenciais.
- [AGENTS.md](AGENTS.md): instruções de desenvolvimento.
- [CHANGELOG.md](CHANGELOG.md): histórico.

## 11. Instalação e execução

A aplicação requer Node.js 20.9 ou superior e npm. Na raiz do repositório:

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Para produção local, use `npm.cmd run build` e `npm.cmd start`. Verificações disponíveis: `npm.cmd run typecheck` e `npm.cmd run lint`.

O `.env.local` deve conter `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, obtidas no projeto Supabase autorizado, e `NEXT_PUBLIC_SITE_URL=http://localhost:3000` para desenvolvimento local. Na Vercel, configure `NEXT_PUBLIC_SITE_URL=https://cronicas-web-seven.vercel.app` no ambiente **Production**. Essa variável é a única fonte de origem pública para links absolutos e callbacks; a aplicação não usa `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL` nem headers `Host`/`Origin` como fallback. Fora de desenvolvimento, URL ausente ou inválida não cai para localhost. O painel administrativo também requer `SUPABASE_SERVICE_ROLE_KEY`, somente no servidor, para convites, listagem de dados Auth e revogação. Nunca use prefixo `NEXT_PUBLIC` nessa chave nem a inclua em código, logs, documentação com valor real ou bundle do navegador. Não versione `.env.local`.

### Configuração do Supabase

1. Em uma instalação nova, aplique em ordem: `20261227150000_create_profiles.sql`, `20261227160000_characters_and_sheet_data.sql`, `20261227170000_character_portraits.sql`, `20261227180000_fix_character_portraits_rls.sql`, `20261227190000_protect_character_resource_maxima.sql`, `20261228120000_protect_player_character_fields.sql`, `20261228130000_restore_player_owned_field_edits.sql`, `20261228140000_allow_linked_player_full_sheet_edits.sql`, `20261228150000_add_character_optimistic_concurrency.sql` e `20261228160000_fix_character_concurrency_rpc_ambiguity.sql`. A 12 é intermediária/restritiva, corrigida pela 13; a 14 define a edição integral da ficha própria com proteção administrativa. A 15 adiciona versionamento otimista e altera o retorno/argumentos da RPC; a 16 corrige resolução de nomes PL/pgSQL nessa RPC. Produção tem histórico manual: a 12 não foi aplicada e 13/14 foram reportadas aplicadas. Não inferir o ledger pelo histórico local.
2. Em Authentication, habilite e-mail/senha, desabilite cadastro público e configure o envio de e-mails/templates de convite e recuperação. Adicione `http://localhost:3000/auth/callback` e `https://cronicas-web-seven.vercel.app/auth/callback` à lista de Redirect URLs permitidos. Mantenha a URL do projeto Supabase (Site URL) alinhada ao domínio público oficial para redirects padrão do Auth.

#### Templates de convite e recuperação

Como a aplicação valida o `TokenHash` no servidor, configure os templates abaixo em **Authentication → Email Templates**. Eles usam o `RedirectTo` dinâmico enviado pelas ações e não dependem do navegador do mestre nem de fragmentos de URL. Mantenha o SMTP atual.

**Invite user** — assunto: `Convite para Crônicas de Erberus`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Convite para Crônicas de Erberus</title>
  </head>
  <body style="margin:0;background:#11120f;color:#f0eee5;font-family:Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#1a1b17;border:1px solid #39392f;border-radius:12px;padding:32px;">
          <tr><td>
            <p style="margin:0;color:#c4a66a;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Crônicas de Erberus</p>
            <h1 style="margin:12px 0 16px;font-family:Georgia,serif;font-size:28px;">Você foi convidado</h1>
            <p style="font-size:15px;line-height:1.6;">Use o botão abaixo para validar o convite e configurar sua conta. Você poderá escolher seu nome de exibição e senha.</p>
            <p style="margin:28px 0;">
              <a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=invite" style="display:inline-block;padding:14px 20px;border-radius:7px;background:#c4a66a;color:#17150f;text-decoration:none;font-weight:bold;">Aceitar convite e ativar conta</a>
            </p>
            <p style="font-size:12px;line-height:1.5;color:#aaa99e;">Se o botão não funcionar, copie o endereço do link e abra-o no navegador. O link é de uso único e pode expirar.</p>
            <p style="font-size:12px;line-height:1.5;color:#aaa99e;">Se você não esperava este convite, ignore esta mensagem.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>
```

**Reset password** — assunto: `Redefinir senha da sua conta`

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Redefinir senha</title>
  </head>
  <body style="margin:0;background:#11120f;color:#f0eee5;font-family:Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#1a1b17;border:1px solid #39392f;border-radius:12px;padding:32px;">
          <tr><td>
            <p style="margin:0;color:#c4a66a;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Crônicas de Erberus</p>
            <h1 style="margin:12px 0 16px;font-family:Georgia,serif;font-size:28px;">Redefinir senha</h1>
            <p style="font-size:15px;line-height:1.6;">Recebemos uma solicitação para redefinir a senha da sua conta. Use o botão abaixo para validar o link e escolher uma nova senha.</p>
            <p style="margin:28px 0;">
              <a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=recovery" style="display:inline-block;padding:14px 20px;border-radius:7px;background:#c4a66a;color:#17150f;text-decoration:none;font-weight:bold;">Validar link e redefinir senha</a>
            </p>
            <p style="font-size:12px;line-height:1.5;color:#aaa99e;">O link é de uso único e pode expirar. Se não foi você quem solicitou a redefinição, ignore esta mensagem.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>
```

Salve os dois templates antes de testar. A mudança não reescreve mensagens já enviadas: reenvie convite/ativação ou solicite um novo link de recuperação após a configuração. Não é necessário alterar o SMTP.

3. Provisione a conta do primeiro mestre pelo Supabase Auth e promova-a pelo procedimento SQL abaixo. O trigger cria contas novas com perfil de jogador. Depois de promover o mestre, convites e revogação são feitos em `/mestre/jogadores`.
4. Para promover a primeira conta, substitua o texto de exemplo pelo e-mail exato no SQL Editor e execute como administrador. Confirme que retorna exatamente uma linha antes de prosseguir. Contas convidadas depois recebem papel jogador pelo trigger:

   ```sql
   update public.profiles as p
   set role = 'mestre'
   from auth.users as u
   where p.id = u.id
     and lower(u.email) = lower('COLOQUE_O_EMAIL_DO_MESTRE')
     and not exists (
       select 1 from public.profiles where role = 'mestre'
     )
   returning p.id, p.role;
   ```

    Perfis não têm permissão de escrita para usuários autenticados; a mudança de papel não pode ser feita pelo próprio jogador.

Convites novos registram em `auth.users.app_metadata.erberus_account_status` o estado `pending`; a ativação valida o token do Supabase, confirma que a sessão pertence a um perfil `jogador` e grava `erberus_activation_verified_at`, válido por uma hora. A tela e a Server Action exigem essa evidência recente além da sessão antes de definir nome/senha. A conclusão grava `active` e `erberus_activated_at`. Para contas antigas sem marcador, o painel mostra **Aguardando ativação** somente quando há evidência de convite e nenhum login registrado; contas com dados insuficientes ou contraditórios aparecem como **Cadastro inconsistente**. Confirmação de e-mail ou mera existência no Auth não prova ativação. O mestre pode enviar a contas antigas um link seguro de recuperação do Supabase que abre a mesma tela de ativação, sem excluir/recriar a conta. Contas ativas recebem recuperação de senha comum.

Revogar acesso remove a conta pelo Supabase Auth Admin, confirma que o usuário deixou de existir e invalida as páginas administrativas. A FK existente remove o perfil e coloca `characters.player_id` como `NULL`; fichas e os demais dados dos personagens permanecem. A consulta preliminar a `profiles` usa a sessão autenticada do mestre e RLS, não a chave administrativa.

Validação manual recomendada em um projeto/contas de teste: convide um endereço não utilizado; abra o e-mail em uma janela sem sessão e conclua nome/senha; repita com outro convite em uma janela com sessão de mestre e confirme o aviso de troca de identidade; reutilize um link e confirme a mensagem de link utilizado/expirado; como mestre, reenvie ativação para uma conta pendente/legada e recuperação para uma conta ativa; revogue uma conta secundária e confirme que ela some de Auth, os personagens ficam sem vínculo e as fichas permanecem. Não use endereços ou contas reais em testes automatizados.

Os templates ativos de convite e recuperação devem usar `{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=invite` ou `type=recovery`, conforme os HTMLs acima. As ações sempre enviam `RedirectTo` com `?next=...`, então o `&amp;` acrescenta parâmetros à query existente. Não use `{{ .ConfirmationURL }}` nesses fluxos: o callback SSR precisa receber `token_hash` e `type` na query para validar por `verifyOtp`, inclusive em outro dispositivo. Não é necessário substituir o SMTP. Links já enviados não mudam quando o template é salvo.

Falhas de contas e de salvamento de fichas do jogador são registradas no servidor como `Account management diagnostic`, sem e-mail, credenciais, tokens ou valores da ficha. Na Vercel, consulte **Project → Logs** (Runtime/Function Logs) e filtre por essa mensagem; `operation`, `stage`, `category`, `errorCode` e `httpStatus` separam listagem, convite, ativação, revogação e falhas de permissão/RPC no salvamento. No callback, `callbackParameters` registra apenas presença/validade booleana de `code`, `token_hash`, `type`, `next` e parâmetros de erro; nenhum valor é gravado. As respostas de envio continuam genéricas quando necessário para evitar enumeração.

Os catálogos TypeScript ficam em `src/data/rpg-catalogs.ts`. Entradas não listadas no documento autoral permanecem vazias, com preenchimento manual disponível; não completar os catálogos por inferência.

Sem a migration de fichas aplicada ou um perfil válido, as operações falham de forma fechada. Convites e revogação no painel requerem a chave administrativa somente no ambiente de servidor. O teste unitário roda com `npm.cmd test`. Testes Supabase ficam ignorados por padrão. Para integração, preencha `.env.test.local` com as variáveis da arquitetura e execute `scripts/check-test-apis.ps1`; em banco novo, rode `scripts/apply-test-migrations.ps1`, ou `scripts/apply-test-followup-migration.ps1` quando o ledger já contém 01–15. Depois execute `node scripts/prepare-supabase-test-accounts.mjs` e `scripts/test-supabase-integration.ps1`, nessa ordem. Por fim `node scripts/cleanup-supabase-test-accounts.mjs` limpa fixtures `integration-%` e as três contas configuradas. Os scripts validam origem/ref, recusam URLs com paths indevidos e não imprimem credenciais. Nunca use produção como projeto de teste.

`npm.cmd run dev` inicia a aplicação. Login, recuperação e logout usam Supabase Auth; rotas de mestre/jogador verificam sessão e papel no servidor, e RLS protege o banco. Fichas e listas relacionadas são salvas em uma única chamada transacional, sem salvamento automático. Retratos usam o bucket privado; o jogador pode editar manualmente todos os campos de sua própria ficha PJ vinculada.

Os painéis usam navegação contextual e controles com foco visível; listas administrativas de fichas passam a cartões em telas pequenas. No editor, alterações pendentes são avisadas ao sair por link, logout, voltar/fechar ou atualizar; o salvamento mostra estado e resposta, bloqueia envios duplicados e rejeita versões desatualizadas com opção de recarregar após confirmação.
