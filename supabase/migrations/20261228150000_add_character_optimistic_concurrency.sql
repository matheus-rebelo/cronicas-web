-- Incremento 06.1: add an atomic optimistic version check to the bundle RPC.
-- Existing manual values and authorization policies are unchanged.

alter table public.characters
  add column version integer not null default 1
  constraint characters_version_positive check (version > 0);

create or replace function public.increment_character_version()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.version := old.version + 1;
  return new;
end;
$$;

revoke all on function public.increment_character_version() from public, anon;
grant execute on function public.increment_character_version() to authenticated;

create trigger increment_character_version
before update on public.characters
for each row execute function public.increment_character_version();

create or replace function public.bump_character_version_from_related_row()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_character_id uuid;
begin
  if tg_table_name = 'character_player_data' and tg_op = 'UPDATE' then
    if (to_jsonb(new) - 'portrait_path' - 'updated_at') = (to_jsonb(old) - 'portrait_path' - 'updated_at') then
      return new;
    end if;
  end if;

  if tg_op = 'DELETE' then
    -- The parent is already being deleted during an FK cascade; do not update it.
    if pg_trigger_depth() > 1 then return old; end if;
    v_character_id := old.character_id;
  else
    v_character_id := new.character_id;
  end if;

  if tg_op = 'UPDATE' then
    if old.character_id is distinct from new.character_id then
      update public.characters
      set updated_at = now()
      where id = old.character_id;
    end if;
  end if;

  update public.characters
  set updated_at = now()
  where id = v_character_id;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function public.bump_character_version_from_related_row() from public, anon;
grant execute on function public.bump_character_version_from_related_row() to authenticated;

create trigger character_player_data_version
after insert or update or delete on public.character_player_data
for each row execute function public.bump_character_version_from_related_row();

create trigger character_items_version
after insert or update or delete on public.character_items
for each row execute function public.bump_character_version_from_related_row();

create trigger character_conditions_version
after insert or update or delete on public.character_conditions
for each row execute function public.bump_character_version_from_related_row();

create trigger gm_notes_version
after insert or update or delete on public.gm_notes
for each row execute function public.bump_character_version_from_related_row();

drop function public.save_character_bundle(uuid, jsonb, jsonb, jsonb, jsonb, jsonb);

create function public.save_character_bundle(
  p_character_id uuid default null,
  p_character jsonb default null,
  p_player_data jsonb default null,
  p_items jsonb default null,
  p_conditions jsonb default null,
  p_gm_notes jsonb default null,
  p_expected_version integer default -1
)
returns table (character_id uuid, version integer)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_character_id uuid := p_character_id;
  v_item jsonb;
  v_condition jsonb;
  v_note jsonb;
  v_mechanical_data jsonb;
  v_player_id uuid;
begin
  if p_character_id is null and p_character is null then
    raise exception 'Character data is required for creation.' using errcode = '22023';
  end if;
  if p_character_id is null and p_expected_version is distinct from 0 then
    raise exception 'Initial character version marker is required.' using errcode = '22023';
  end if;

  if p_character is not null then
    if jsonb_typeof(p_character) <> 'object' then
      raise exception 'Character data must be an object.' using errcode = '22023';
    end if;

    v_mechanical_data := coalesce(nullif(p_character -> 'mechanical_data', 'null'::jsonb), '{}'::jsonb);
    if jsonb_typeof(v_mechanical_data) <> 'object' then
      raise exception 'Manual character data must be an object.' using errcode = '22023';
    end if;

    v_player_id := nullif(p_character ->> 'player_id', '')::uuid;
    if v_player_id is not null and not exists (
      select 1 from public.profiles as p
      where p.id = v_player_id and p.role = 'jogador'
    ) then
      raise exception 'The linked account is not a player profile.' using errcode = '22023';
    end if;

    if p_character_id is null then
      insert into public.characters (
        created_by, player_id, character_type, status, name, age, mechanical_data
      ) values (
        (select auth.uid()),
        v_player_id,
        coalesce(nullif(p_character ->> 'character_type', ''), 'pj'),
        coalesce(nullif(p_character ->> 'status', ''), 'rascunho'),
        coalesce(p_character ->> 'name', ''),
        p_character ->> 'age',
        v_mechanical_data
      ) returning id into v_character_id;
    else
      if p_expected_version is null or p_expected_version < 1 then
        raise exception 'Expected character version is required.' using errcode = '22023';
      end if;

      update public.characters
      set player_id = v_player_id,
          character_type = coalesce(nullif(p_character ->> 'character_type', ''), character_type),
          status = coalesce(nullif(p_character ->> 'status', ''), status),
          name = coalesce(p_character ->> 'name', ''),
          age = p_character ->> 'age',
          mechanical_data = v_mechanical_data,
          updated_at = now()
      where id = p_character_id
        and version = p_expected_version;

      if not found then
        raise exception 'Character version conflict or unavailable character.' using errcode = '40001';
      end if;
    end if;
  elsif p_character_id is not null then
    if p_expected_version is null or p_expected_version < 1 then
      raise exception 'Expected character version is required.' using errcode = '22023';
    end if;
    update public.characters
    set updated_at = now()
    where id = p_character_id and version = p_expected_version;
    if not found then
      raise exception 'Character version conflict or unavailable character.' using errcode = '40001';
    end if;
  end if;

  if p_player_data is not null then
    if jsonb_typeof(p_player_data) <> 'object' then
      raise exception 'Player data must be an object.' using errcode = '22023';
    end if;
    insert into public.character_player_data (
      character_id, appearance, history, personality, motivations, objectives,
      beliefs, principles, realm_origin, personal_notes, pv_current, pv_max,
      pe_current, pe_max, pm_current, pm_max, moral_current, copper, silver,
      gold, modifiers, updated_at
    ) values (
      v_character_id,
      coalesce(p_player_data ->> 'appearance', ''),
      coalesce(p_player_data ->> 'history', ''),
      coalesce(p_player_data ->> 'personality', ''),
      coalesce(p_player_data ->> 'motivations', ''),
      coalesce(p_player_data ->> 'objectives', ''),
      coalesce(p_player_data ->> 'beliefs', ''),
      coalesce(p_player_data ->> 'principles', ''),
      coalesce(p_player_data ->> 'realm_origin', ''),
      coalesce(p_player_data ->> 'personal_notes', ''),
      coalesce(p_player_data ->> 'pv', ''),
      coalesce(p_player_data ->> 'pv_max', ''),
      coalesce(p_player_data ->> 'pe', ''),
      coalesce(p_player_data ->> 'pe_max', ''),
      coalesce(p_player_data ->> 'pm', ''),
      coalesce(p_player_data ->> 'pm_max', ''),
      coalesce(p_player_data ->> 'moral', ''),
      coalesce(p_player_data ->> 'copper', ''),
      coalesce(p_player_data ->> 'silver', ''),
      coalesce(p_player_data ->> 'gold', ''),
      coalesce(p_player_data ->> 'modifiers', ''),
      now()
    ) on conflict (character_id) do update set
      appearance = excluded.appearance,
      history = excluded.history,
      personality = excluded.personality,
      motivations = excluded.motivations,
      objectives = excluded.objectives,
      beliefs = excluded.beliefs,
      principles = excluded.principles,
      realm_origin = excluded.realm_origin,
      personal_notes = excluded.personal_notes,
      pv_current = excluded.pv_current,
      pv_max = excluded.pv_max,
      pe_current = excluded.pe_current,
      pe_max = excluded.pe_max,
      pm_current = excluded.pm_current,
      pm_max = excluded.pm_max,
      moral_current = excluded.moral_current,
      copper = excluded.copper,
      silver = excluded.silver,
      gold = excluded.gold,
      modifiers = excluded.modifiers,
      updated_at = now();
  end if;

  if p_items is not null then
    if jsonb_typeof(p_items) <> 'array' then
      raise exception 'Items must be an array.' using errcode = '22023';
    end if;
    delete from public.character_items where character_id = v_character_id;
    for v_item in select value from jsonb_array_elements(p_items)
    loop
      if jsonb_typeof(v_item) <> 'object' then
        raise exception 'Each item must be an object.' using errcode = '22023';
      end if;
      insert into public.character_items (
        character_id, item_name, details, quantity, is_equipped, durability_current, durability_max
      ) values (
        v_character_id,
        coalesce(v_item ->> 'item_name', ''),
        coalesce(v_item ->> 'details', ''),
        nullif(v_item ->> 'quantity', '')::numeric,
        coalesce(nullif(v_item ->> 'is_equipped', '')::boolean, false),
        nullif(v_item ->> 'durability_current', '')::numeric,
        nullif(v_item ->> 'durability_max', '')::numeric
      );
    end loop;
  end if;

  if p_conditions is not null then
    if jsonb_typeof(p_conditions) <> 'array' then
      raise exception 'Conditions must be an array.' using errcode = '22023';
    end if;
    delete from public.character_conditions where character_id = v_character_id;
    for v_condition in select value from jsonb_array_elements(p_conditions)
    loop
      if jsonb_typeof(v_condition) <> 'object' then
        raise exception 'Each condition must be an object.' using errcode = '22023';
      end if;
      insert into public.character_conditions (character_id, condition_name, intensity, details)
      values (
        v_character_id,
        coalesce(v_condition ->> 'condition_name', ''),
        coalesce(v_condition ->> 'intensity', ''),
        coalesce(v_condition ->> 'details', '')
      );
    end loop;
  end if;

  if p_gm_notes is not null then
    if jsonb_typeof(p_gm_notes) <> 'array' then
      raise exception 'Master notes must be an array.' using errcode = '22023';
    end if;
    delete from public.gm_notes where character_id = v_character_id;
    for v_note in select value from jsonb_array_elements(p_gm_notes)
    loop
      if jsonb_typeof(v_note) <> 'string' then
        raise exception 'Each master note must be text.' using errcode = '22023';
      end if;
      if length(btrim(v_note #>> '{}')) > 0 then
        insert into public.gm_notes (character_id, author_id, content)
        values (v_character_id, (select auth.uid()), v_note #>> '{}');
      end if;
    end loop;
  end if;

  return query
    select c.id, c.version
    from public.characters as c
    where c.id = v_character_id;
end;
$$;

revoke all on function public.save_character_bundle(uuid, jsonb, jsonb, jsonb, jsonb, jsonb, integer)
  from public, anon;
grant execute on function public.save_character_bundle(uuid, jsonb, jsonb, jsonb, jsonb, jsonb, integer)
  to authenticated;
