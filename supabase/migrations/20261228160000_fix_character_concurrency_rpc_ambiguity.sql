-- Incremento 06.2: table-returning output names overlap with table columns in
-- save_character_bundle. Resolve unqualified SQL identifiers as columns.
-- This updates the existing RPC in place; no table data is changed.

do $migration$
declare
  v_definition text;
  v_fixed_definition text;
begin
  select pg_get_functiondef(
    'public.save_character_bundle(uuid,jsonb,jsonb,jsonb,jsonb,jsonb,integer)'::regprocedure
  ) into v_definition;

  if position('#variable_conflict use_column' in v_definition) > 0 then
    return;
  end if;

  v_fixed_definition := regexp_replace(
    v_definition,
    '(AS \$function\$[[:space:]]*)(DECLARE)',
    E'\\1#variable_conflict use_column\n\\2',
    'i'
  );

  if v_fixed_definition = v_definition then
    raise exception 'Could not install the expected save_character_bundle identifier-resolution directive.';
  end if;

  execute v_fixed_definition;
end;
$migration$;
