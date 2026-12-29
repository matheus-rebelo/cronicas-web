-- Incremento 06.1 — auditoria read-only do banco de produção
-- Cada bloco é independente. Executar manualmente no SQL Editor do projeto
-- correto. Todos os comandos abaixo são SELECT; não exportam linhas de negócio.

-- 1. Tabelas, colunas e estado efetivo de RLS
-- Esperado: as seis tabelas existem e rls_enabled=true. rls_forced pode ser
-- false: policies continuam aplicadas a authenticated. Falta de tabela/RLS é
-- alta; falta de characters.version após migration 15 é alta.
with expected(table_name) as (
  values ('profiles'), ('characters'), ('character_player_data'),
         ('character_items'), ('character_conditions'), ('gm_notes')
)
select e.table_name,
       c.oid is not null as table_exists,
       c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced,
       coalesce(cols.column_names, '[]'::jsonb) as columns
from expected as e
left join pg_namespace as n on n.nspname = 'public'
left join pg_class as c on c.relnamespace = n.oid and c.relname = e.table_name and c.relkind in ('r', 'p')
left join lateral (
  select jsonb_agg(jsonb_build_object(
    'name', a.attname,
    'type', pg_catalog.format_type(a.atttypid, a.atttypmod),
    'not_null', a.attnotnull
  ) order by a.attnum) as column_names
  from pg_attribute as a
  where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
) as cols on true
order by e.table_name;

-- 2. Policies RLS existentes (inclui policies inesperadas)
-- Esperadas: Profiles are visible to their owner and the master;
-- characters_master_all; characters_player_select_linked_pj;
-- characters_player_update_own_linked_pj; character_player_data_access;
-- character_items_access; character_conditions_access; gm_notes_master_select,
-- gm_notes_master_insert, gm_notes_master_update, gm_notes_master_delete;
-- character_portraits_access_authorized_characters no storage.objects.
-- Policies ausentes/mais amplas são alta; policy extra permissiva em dados
-- privados é crítica/alta conforme o recurso. Policies extras precisam revisão.
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where (schemaname = 'public' and tablename in
       ('profiles','characters','character_player_data','character_items','character_conditions','gm_notes'))
   or (schemaname = 'storage' and tablename = 'objects')
order by schemaname, tablename, policyname;

-- 3. Privilégios efetivos de anon, authenticated e service_role
-- has_table_privilege inclui privilégios herdados. RLS continua sendo uma
-- barreira separada; service_role normalmente possui BYPASSRLS.
-- Esperado: anon sem privilégios nas tabelas privadas; authenticated SELECT
-- em profiles e CRUD tabelar nas fichas/notas, ainda limitado por RLS. service_role
-- é privilegiado e deve existir só em contexto administrativo server-only. Um
-- grant inesperado a anon é crítico; authenticated excessivo com RLS íntegra é
-- alto se existir policy permissiva, senão deve ser comparado à migration.
with roles(role_name) as (values ('anon'), ('authenticated'), ('service_role')),
tables(table_name) as (
  values ('public.profiles'), ('public.characters'), ('public.character_player_data'),
         ('public.character_items'), ('public.character_conditions'), ('public.gm_notes'),
         ('storage.objects')
)
select r.role_name,
       t.table_name,
       to_regclass(t.table_name) is not null as relation_exists,
       case when to_regclass(t.table_name) is not null then has_table_privilege(r.role_name, t.table_name, 'SELECT') end as can_select,
       case when to_regclass(t.table_name) is not null then has_table_privilege(r.role_name, t.table_name, 'INSERT') end as can_insert,
       case when to_regclass(t.table_name) is not null then has_table_privilege(r.role_name, t.table_name, 'UPDATE') end as can_update,
       case when to_regclass(t.table_name) is not null then has_table_privilege(r.role_name, t.table_name, 'DELETE') end as can_delete,
       pg_roles.rolbypassrls,
       pg_roles.rolsuper
from roles as r
join pg_roles on pg_roles.rolname = r.role_name
cross join tables as t
order by r.role_name, t.table_name;

-- Privilégios efetivos por coluna (detecta GRANTs específicos que uma
-- consulta apenas por tabela poderia ocultar)
select r.role_name,
       c.table_schema,
       c.table_name,
       c.column_name,
       has_column_privilege(r.role_name,
         format('%I.%I', c.table_schema, c.table_name), c.column_name, 'SELECT') as can_select,
       has_column_privilege(r.role_name,
         format('%I.%I', c.table_schema, c.table_name), c.column_name, 'INSERT') as can_insert,
       has_column_privilege(r.role_name,
         format('%I.%I', c.table_schema, c.table_name), c.column_name, 'UPDATE') as can_update
from (values ('anon'), ('authenticated'), ('service_role')) as r(role_name)
join pg_roles on pg_roles.rolname = r.role_name
join information_schema.columns as c
  on (c.table_schema = 'public' and c.table_name in
      ('profiles','characters','character_player_data','character_items','character_conditions','gm_notes'))
  or (c.table_schema = 'storage' and c.table_name = 'objects')
order by r.role_name, c.table_schema, c.table_name, c.ordinal_position;

-- 4. Funções/RPCs, SECURITY mode, search_path, grants efetivos e definição
-- pg_get_functiondef exibe código de função, não conteúdo de fichas/segredos.
-- Esperado: current_profile_role e handle_new_auth_user SECURITY DEFINER com
-- search_path vazio; save_character_bundle e triggers SECURITY INVOKER com
-- search_path vazio. RPC deve ter assinatura de 7 args terminando integer e
-- retorno TABLE(character_id uuid, version integer); sem overload antigo de 6
-- args. SECURITY DEFINER inesperado ou RPC antiga executável: crítica/alta.
select p.oid::regprocedure as function_signature,
       p.prosecdef as security_definer,
       case when p.prosecdef then 'SECURITY DEFINER' else 'SECURITY INVOKER' end as security_mode,
       p.proconfig as function_settings,
       has_function_privilege('anon', p.oid, 'EXECUTE') as anon_can_execute,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_can_execute,
       has_function_privilege('service_role', p.oid, 'EXECUTE') as service_role_can_execute,
       pg_get_functiondef(p.oid) as definition
from pg_proc as p
join pg_namespace as n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'current_profile_role', 'handle_new_auth_user', 'save_character_bundle',
    'protect_player_character_resource_maxima', 'protect_player_character_admin_fields',
    'increment_character_version', 'bump_character_version_from_related_row'
  )
order by p.proname, p.oid::regprocedure::text;

-- 5. Triggers habilitados e funções chamadas
-- Esperados: on_auth_user_created_create_profile em auth.users;
-- protect_player_character_resource_maxima em character_player_data;
-- protect_player_character_admin_fields e increment_character_version em
-- characters; character_player_data_version, character_items_version,
-- character_conditions_version e gm_notes_version. Trigger ausente/desabilitado
-- que reduza proteção é alta.
select n.nspname as schema_name,
       c.relname as table_name,
       t.tgname as trigger_name,
       case t.tgenabled when 'O' then 'enabled' when 'D' then 'disabled'
                        when 'R' then 'replica only' when 'A' then 'always'
                        else t.tgenabled::text end as trigger_state,
       p.oid::regprocedure as trigger_function,
       pg_get_triggerdef(t.oid, true) as definition
from pg_trigger as t
join pg_class as c on c.oid = t.tgrelid
join pg_namespace as n on n.oid = c.relnamespace
join pg_proc as p on p.oid = t.tgfoid
where not t.tgisinternal
  and ((n.nspname = 'auth' and c.relname = 'users')
       or (n.nspname = 'public' and c.relname in
           ('characters','character_player_data','character_items','character_conditions','gm_notes')))
order by n.nspname, c.relname, t.tgname;

-- 6. Restrições, FKs, ações de exclusão e índices de integridade/desempenho
-- Esperado: profiles.id -> auth.users.id CASCADE; characters.created_by ->
-- profiles.id RESTRICT; characters.player_id -> profiles.id SET NULL; filhos
-- character_id -> characters.id CASCADE; gm_notes.author_id -> profiles.id
-- RESTRICT; checks de tipo/status/objeto JSON, NPC sem vínculo e version>0.
-- A ausência de FKs/checks administrativos é alta. Índices esperados: characters
-- created_by, player_id parcial, (character_type,status), itens character_id,
-- conditions character_id e gm_notes(character_id,created_at).
select n.nspname as schema_name,
       c.relname as table_name,
       con.conname as constraint_name,
       case con.contype when 'p' then 'primary key' when 'f' then 'foreign key'
                        when 'c' then 'check' when 'u' then 'unique'
                        when 'x' then 'exclusion' else con.contype::text end as constraint_type,
       case when con.contype = 'f' then
         case con.confdeltype when 'a' then 'NO ACTION' when 'r' then 'RESTRICT'
                              when 'c' then 'CASCADE' when 'n' then 'SET NULL'
                              when 'd' then 'SET DEFAULT' else con.confdeltype::text end
       end as on_delete,
       pg_get_constraintdef(con.oid, true) as definition
from pg_constraint as con
join pg_class as c on c.oid = con.conrelid
join pg_namespace as n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('profiles','characters','character_player_data','character_items','character_conditions','gm_notes')
order by c.relname, con.contype, con.conname;

select schemaname, tablename, indexname, indexdef
from pg_indexes
where schemaname = 'public'
  and tablename in ('profiles','characters','character_player_data','character_items','character_conditions','gm_notes')
order by tablename, indexname;

-- Bucket e policy Storage: não retorna nomes de objetos nem bytes
-- Esperado: existe character-portraits, public=false, limite 5242880 bytes,
-- MIME image/jpeg, image/png, image/webp e uma policy autorizando mestre ou
-- jogador vinculado ao PJ pelo path <character-id>/portrait. Bucket público ou
-- policy sem vínculo é crítica; policy ausente é alta.
select b.id as bucket_id,
       b.name,
       b.public,
       b.file_size_limit,
       b.allowed_mime_types,
       p.policyname,
       p.permissive,
       p.roles,
       p.cmd,
       p.qual,
       p.with_check
from storage.buckets as b
left join pg_policies as p
  on p.schemaname = 'storage' and p.tablename = 'objects'
 and (coalesce(p.qual, '') like '%character-portraits%'
      or coalesce(p.with_check, '') like '%character-portraits%')
where b.id = 'character-portraits'
order by p.policyname;

-- 7. Ledger de migrations (opcional; ledger pode não existir ou não refletir SQL manual)
-- A 20261228120000 pode estar ausente e 13/14 terem sido aplicadas manualmente;
-- ausência de linhas no ledger NÃO prova ausência dos objetos. Compare função,
-- trigger, policy, coluna/version e RPC acima. Migration 15 só aparece depois
-- de aplicada pelo operador; sua falta isolada não indica ledger inconsistente.
select to_regclass('supabase_migrations.schema_migrations') as migration_ledger_relation;

-- Execute esta segunda consulta somente se a relação acima existir.
select version, name
from supabase_migrations.schema_migrations
order by version;
