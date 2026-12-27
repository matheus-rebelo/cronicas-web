# Implantação

## Objetivo

Registrar o processo futuro de publicação e operação, sem configurar serviços nesta etapa.

## Destino previsto

Vercel; pipeline com GitHub Actions. Ambientes, domínios, regiões, planos e estratégia de branches **pendentes**.

## Segurança operacional

- Guardar segredos em mecanismo apropriado de variáveis/segredos, nunca no repositório.
- Separar credenciais e dados por ambiente.
- Definir revisões de segurança, acesso operacional e resposta a incidentes.

## Procedimentos pendentes

Build e verificações; provisionamento Supabase/PostgreSQL; migrações e reversão; backups e restauração; monitoramento; promoção entre ambientes; rollback; responsáveis e checklist de release. Decisões operacionais que afetam a implantação estão centralizadas em [`planejamento.md`](planejamento.md#decisoes-pendentes); não há ambiente implantado nesta etapa.
