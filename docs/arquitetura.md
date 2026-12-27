# Arquitetura

Este documento reúne a direção técnica. A stack e os componentes abaixo são **previstos**, não configurados nem integralmente aprovados. As regras e requisitos funcionais permanecem no [README](../README.md) e as mecânicas no [documento do RPG](regras-do-rpg.md).

## Stack prevista

| Área | Tecnologias previstas | Estado |
|---|---|---|
| Aplicação | Next.js, React, TypeScript, Tailwind CSS | Não inicializada |
| Dados e serviços | Supabase, PostgreSQL, Supabase Auth, RLS e Supabase Storage | Não configurados |
| Qualidade | Vitest, Playwright; ESLint/Prettier como opções | Não configurados |
| Automação e hospedagem | GitHub Actions e Vercel | Não configuradas |
| Opções de UI/validação | shadcn/ui, Lucide e Zod | Adoção não decidida |

Versões, dependências finais, limites de serviço e alternativas precisam de aprovação. Não instalar nesta fase documental.

## Arquitetura da aplicação

Direção proposta: monólito modular com Next.js, mantendo responsabilidades separadas:

| Responsabilidade | Conteúdo |
|---|---|
| Apresentação | Páginas, componentes, formulários e navegação. |
| Aplicação | Coordenação dos fluxos de usuário e operações. |
| Domínio | Validações da aplicação e regras oficiais do RPG referenciadas em fonte única. |
| Infraestrutura | Autenticação, persistência e armazenamento de arquivos. |

Não há estrutura de pastas/código aprovada; não presumir nomes ou criar arquitetura de diretórios sem tarefa específica. A lógica de regras não deve ser duplicada em componentes visuais.

## Autenticação e autorização

Os requisitos e matriz de permissões estão no [README](../README.md). Supabase Auth e RLS são opções da stack, não políticas já implementadas. A autorização deve ser verificada além da interface e aplicar isolamento por papel e vínculo. Convites, número de mestres, vínculo único, revogação e permissões exatas ainda são propostas no README; a implementação dessas decisões depende de aprovação.

## Dados e persistência

Conceitos identificados: usuário/conta, ficha de personagem, tipo PJ/NPC e vínculo da ficha com jogador. Dados de identidade, narrativas, atributos, recursos, inventário e anotações decorrem dos RF do README, mas o esquema, campos, relações, cardinalidades, índices, auditoria e versionamento não estão definidos. Ficha completa/simplificada e estados administrativos também dependem de decisão.

Não criar schema ou migrations nesta etapa. Derivados devem ser calculados com regras oficiais; decidir o que persistir sem duplicar a fonte autoral.

## Imagens e privacidade

Supabase Storage é previsto para retratos, sem buckets/policies configurados. Formatos, limites de tamanho, retenção e acesso ainda precisam ser definidos. Credenciais e chaves privadas não devem ser expostas ao cliente nem versionadas. Dados e mensagens de erro devem respeitar a matriz e não revelar fichas ou anotações privadas.

## Testes

Estratégia inicial prevista:

- Vitest para cálculos, validações e lógica isolada, apenas quando as regras correspondentes estiverem documentadas.
- Testes de integração para persistência e autorização.
- Playwright para fluxos essenciais do mestre e jogador, incluindo negações de acesso e persistência confirmada.
- Testes de acessibilidade e responsividade alinhados aos RNF do README.

Ambientes, dados de teste, execução no CI, cobertura-alvo e critérios detalhados ainda não foram definidos. Testes não autorizam inventar comportamento mecânico.

## Ambientes e implantação

GitHub Actions e Vercel são destinos previstos. Desenvolvimento, preview e produção não estão configurados; separar segredos/dados por ambiente e usar HTTPS em produção (RNF-20). Comandos, variáveis, migrações, promoção, rollback, monitoramento e responsáveis permanecem a definir. Backup/restauração precisa de procedimento antes de produção (RNF-18).

## Decisões técnicas pendentes

- **DP-06:** formatos, tamanho, retenção e política de acesso de retratos.
- **DP-07:** backup e restauração.
- **DP-09:** condições de medição da meta de desempenho RNF-03.
- **DP-10:** aprovar modelo lógico/físico e relações dos dados.
- **DP-21 (proposta):** confirmar stack, versões e dependências.
- **DP-22 (proposta):** definir limites da topologia e ambientes sem presumir infraestrutura.
- Traduzir a matriz aprovada no README em autorização de servidor/RLS e definir comportamento de concorrência de gravação (relacionado a DP-17).

Definições mecânicas ausentes não bloqueiam a estrutura técnica que não dependa delas; bloqueiam apenas regras/cálculos específicos.
