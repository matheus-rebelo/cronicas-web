-- Auditoria read-only de produção. Execute este único SELECT no SQL Editor.
-- O resultado é uma célula JSONB/JSON exportável; não retorna linhas de contas,
-- personagens, notas, objetos ou qualquer conteúdo de negócio.
-- Nenhuma consulta abaixo grava dados. O ledger é opcional e lido dinamicamente.

with expected_tables(table_name) as (
  values ('profiles'), ('characters'), ('character_player_data'),
         ('character_items'), ('character_conditions'), ('gm_notes')
),
role_names(role_name) as (values ('anon'), ('authenticated'), ('service_role')),
expected_relations(table_name) as (
  values ('public.profiles'), ('public.characters'), ('public.character_player_data'),
         ('public.character_items'), ('public.character_conditions'), ('public.gm_notes'),
         ('storage.objects')
),
migration_ledger as (
  select
    to_regclass('supabase_migrations.schema_migrations') is not null as ledger_exists,
    case
      when to_regclass('supabase_migrations.schema_migrations') is null then
        '<migration-ledger present="false">Ledger ausente; SQL manual pode não estar registrado.</migration-ledger>'::xml
      else query_to_xml(
        'select version, name from supabase_migrations.schema_migrations order by version',
        true, false, ''
      )
    end as entries_xml
)
select jsonb_pretty(jsonb_build_object(
  'audit_scope', jsonb_build_object(
    'read_only', true,
    'business_rows_returned', false,
    'note', 'Compare definições efetivas; a ausência do ledger não prova ausência de SQL aplicado manualmente.'
  ),
  'expected_and_severity', jsonb_build_object(
    'tables_and_rls', 'As seis tabelas public esperadas existem com RLS habilitado; ausência de tabela/RLS é alta.',
    'policies', 'Devem existir as policies de mestre/jogador/notas e Storage do projeto; policy extra ampla em dado privado é crítica/alta.',
    'grants', 'anon sem acesso privado; authenticated limitado por RLS; service_role privilegiado e somente server-side.',
    'functions', 'current_profile_role e handle_new_auth_user são SECURITY DEFINER; RPC e triggers de proteção/versionamento são SECURITY INVOKER; search_path vazio.',
    'triggers', 'Triggers de Auth, proteção administrativa, recurso e bump de versão devem estar habilitados.',
    'integrity', 'FK/check de tipo, vínculo e versão e índices de acesso esperados devem existir; ausência de proteção referencial é alta.',
    'storage', 'character-portraits privado, 5 MB, JPEG/PNG/WebP e policy por papel/vínculo/path; público ou sem vínculo é crítico/alto.'
  ),
  'tables_rls_columns', coalesce((
    select jsonb_agg(jsonb_build_object(
      'table', e.table_name,
      'exists', c.oid is not null,
      'rls_enabled', c.relrowsecurity,
      'rls_forced', c.relforcerowsecurity,
      'columns', coalesce(cols.column_list, '[]'::jsonb)
    ) order by e.table_name)
    from expected_tables as e
    left join pg_namespace as n on n.nspname = 'public'
    left join pg_class as c on c.relnamespace = n.oid and c.relname = e.table_name and c.relkind in ('r','p')
    left join lateral (
      select jsonb_agg(jsonb_build_object(
        'name', a.attname,
        'type', pg_catalog.format_type(a.atttypid, a.atttypmod),
        'not_null', a.attnotnull
      ) order by a.attnum) as column_list
      from pg_attribute as a
      where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    ) as cols on true
  ), '[]'::jsonb),
  'rls_policies', coalesce((
    select jsonb_agg(jsonb_build_object(
      'schema', schemaname,
      'table', tablename,
      'name', policyname,
      'permissive', permissive,
      'roles', roles,
      'command', cmd,
      'using', qual,
      'with_check', with_check
    ) order by schemaname, tablename, policyname)
    from pg_policies
    where (schemaname = 'public' and tablename in
           ('profiles','characters','character_player_data','character_items','character_conditions','gm_notes'))
       or (schemaname = 'storage' and tablename = 'objects')
  ), '[]'::jsonb),
  'roles', coalesce((
    select jsonb_agg(jsonb_build_object(
      'role', r.role_name,
      'exists', p.rolname is not null,
      'bypass_rls', p.rolbypassrls,
      'superuser', p.rolsuper
    ) order by r.role_name)
    from role_names as r
    left join pg_roles as p on p.rolname = r.role_name
  ), '[]'::jsonb),
  'effective_table_privileges', coalesce((
    select jsonb_agg(jsonb_build_object(
      'role', r.role_name,
      'relation', rel.table_name,
      'relation_exists', to_regclass(rel.table_name) is not null,
      'select', case when to_regclass(rel.table_name) is not null then has_table_privilege(r.role_name, rel.table_name, 'SELECT') end,
      'insert', case when to_regclass(rel.table_name) is not null then has_table_privilege(r.role_name, rel.table_name, 'INSERT') end,
      'update', case when to_regclass(rel.table_name) is not null then has_table_privilege(r.role_name, rel.table_name, 'UPDATE') end,
      'delete', case when to_regclass(rel.table_name) is not null then has_table_privilege(r.role_name, rel.table_name, 'DELETE') end
    ) order by r.role_name, rel.table_name)
    from role_names as r cross join expected_relations as rel
    where exists (select 1 from pg_roles as p where p.rolname = r.role_name)
  ), '[]'::jsonb),
  'effective_column_privileges', coalesce((
    select jsonb_agg(jsonb_build_object(
      'role', r.role_name,
      'schema', c.table_schema,
      'table', c.table_name,
      'column', c.column_name,
      'select', has_column_privilege(r.role_name, format('%I.%I', c.table_schema, c.table_name), c.column_name, 'SELECT'),
      'insert', has_column_privilege(r.role_name, format('%I.%I', c.table_schema, c.table_name), c.column_name, 'INSERT'),
      'update', has_column_privilege(r.role_name, format('%I.%I', c.table_schema, c.table_name), c.column_name, 'UPDATE')
    ) order by r.role_name, c.table_schema, c.table_name, c.ordinal_position)
    from role_names as r
    join pg_roles as p on p.rolname = r.role_name
    join information_schema.columns as c
      on (c.table_schema = 'public' and c.table_name in
          ('profiles','characters','character_player_data','character_items','character_conditions','gm_notes'))
      or (c.table_schema = 'storage' and c.table_name = 'objects')
  ), '[]'::jsonb),
  'functions_rpc_security_and_definitions', coalesce((
    select jsonb_agg(jsonb_build_object(
      'signature', p.oid::regprocedure::text,
      'security_definer', p.prosecdef,
      'security_mode', case when p.prosecdef then 'SECURITY DEFINER' else 'SECURITY INVOKER' end,
      'settings', p.proconfig,
      'anon_execute', has_function_privilege('anon', p.oid, 'EXECUTE'),
      'authenticated_execute', has_function_privilege('authenticated', p.oid, 'EXECUTE'),
      'service_role_execute', has_function_privilege('service_role', p.oid, 'EXECUTE'),
      'definition', pg_get_functiondef(p.oid)
    ) order by p.proname, p.oid::regprocedure::text)
    from pg_proc as p
    join pg_namespace as n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in (
        'current_profile_role', 'handle_new_auth_user', 'save_character_bundle',
        'protect_player_character_resource_maxima', 'protect_player_character_admin_fields',
        'increment_character_version', 'bump_character_version_from_related_row'
      )
  ), '[]'::jsonb),
  'triggers', coalesce((
    select jsonb_agg(jsonb_build_object(
      'schema', n.nspname,
      'table', c.relname,
      'name', t.tgname,
      'enabled', case t.tgenabled when 'O' then 'enabled' when 'D' then 'disabled' when 'R' then 'replica only' when 'A' then 'always' else t.tgenabled::text end,
      'function', p.oid::regprocedure::text,
      'definition', pg_get_triggerdef(t.oid, true)
    ) order by n.nspname, c.relname, t.tgname)
    from pg_trigger as t
    join pg_class as c on c.oid = t.tgrelid
    join pg_namespace as n on n.oid = c.relnamespace
    join pg_proc as p on p.oid = t.tgfoid
    where not t.tgisinternal
      and ((n.nspname = 'auth' and c.relname = 'users')
           or (n.nspname = 'public' and c.relname in
               ('characters','character_player_data','character_items','character_conditions','gm_notes')))
  ), '[]'::jsonb),
  'constraints_foreign_keys', coalesce((
    select jsonb_agg(jsonb_build_object(
      'schema', n.nspname,
      'table', c.relname,
      'name', con.conname,
      'type', case con.contype when 'p' then 'primary key' when 'f' then 'foreign key' when 'c' then 'check' when 'u' then 'unique' when 'x' then 'exclusion' else con.contype::text end,
      'on_delete', case when con.contype = 'f' then case con.confdeltype when 'a' then 'NO ACTION' when 'r' then 'RESTRICT' when 'c' then 'CASCADE' when 'n' then 'SET NULL' when 'd' then 'SET DEFAULT' else con.confdeltype::text end end,
      'definition', pg_get_constraintdef(con.oid, true)
    ) order by c.relname, con.contype, con.conname)
    from pg_constraint as con
    join pg_class as c on c.oid = con.conrelid
    join pg_namespace as n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname in ('profiles','characters','character_player_data','character_items','character_conditions','gm_notes')
  ), '[]'::jsonb),
  'indexes', coalesce((
    select jsonb_agg(jsonb_build_object(
      'schema', schemaname,
      'table', tablename,
      'name', indexname,
      'definition', indexdef
    ) order by tablename, indexname)
    from pg_indexes
    where schemaname = 'public'
      and tablename in ('profiles','characters','character_player_data','character_items','character_conditions','gm_notes')
  ), '[]'::jsonb),
  'storage', coalesce((
    select jsonb_agg(jsonb_build_object(
      'bucket', b.id,
      'name', b.name,
      'public', b.public,
      'file_size_limit', b.file_size_limit,
      'allowed_mime_types', b.allowed_mime_types,
      'policy', case when p.policyname is null then null else jsonb_build_object(
        'name', p.policyname,
        'permissive', p.permissive,
        'roles', p.roles,
        'command', p.cmd,
        'using', p.qual,
        'with_check', p.with_check
      ) end
    ) order by p.policyname)
    from storage.buckets as b
    left join pg_policies as p
      on p.schemaname = 'storage' and p.tablename = 'objects'
     and (coalesce(p.qual, '') like '%character-portraits%'
          or coalesce(p.with_check, '') like '%character-portraits%')
    where b.id = 'character-portraits'
  ), '[]'::jsonb),
  'storage_objects_rls', coalesce((
    select jsonb_build_object(
      'exists', true,
      'rls_enabled', c.relrowsecurity,
      'rls_forced', c.relforcerowsecurity
    )
    from pg_class as c
    join pg_namespace as n on n.oid = c.relnamespace
    where n.nspname = 'storage' and c.relname = 'objects' and c.relkind in ('r','p')
  ), jsonb_build_object('exists', false, 'rls_enabled', false, 'rls_forced', false)),
  'migration_ledger', jsonb_build_object(
    'exists', migration_ledger.ledger_exists,
    'entries_xml', migration_ledger.entries_xml,
    'manual_sql_note', 'Ausência do ledger não comprova ausência de alterações aplicadas pelo SQL Editor.'
  )
)) as production_database_audit_json
from migration_ledger;
