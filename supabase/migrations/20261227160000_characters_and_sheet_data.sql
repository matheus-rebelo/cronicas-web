-- Character storage with manual values and row-level access control.
-- No RPG compatibility checks, calculations, catalogs, or automatic effects.

create table public.characters (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles (id) on delete restrict,
  player_id uuid references public.profiles (id) on delete set null,
  character_type text not null default 'pj'
    constraint characters_type_check check (character_type in ('pj', 'npc')),
  status text not null default 'rascunho'
    constraint characters_status_check check (status in ('rascunho', 'ativo', 'arquivado')),
  name text not null default '',
  age text,
  mechanical_data jsonb not null default '{}'::jsonb
    constraint characters_mechanical_data_object check (jsonb_typeof(mechanical_data) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint npc_without_player_link check (character_type = 'pj' or player_id is null)
);

create index characters_created_by_idx on public.characters (created_by);
create index characters_player_id_idx on public.characters (player_id) where player_id is not null;
create index characters_type_status_idx on public.characters (character_type, status);

create table public.character_player_data (
  character_id uuid primary key references public.characters (id) on delete cascade,
  appearance text not null default '',
  history text not null default '',
  personality text not null default '',
  motivations text not null default '',
  objectives text not null default '',
  beliefs text not null default '',
  principles text not null default '',
  realm_origin text not null default '',
  personal_notes text not null default '',
  pv_current text not null default '',
  pv_max text not null default '',
  pe_current text not null default '',
  pe_max text not null default '',
  pm_current text not null default '',
  pm_max text not null default '',
  moral_current text not null default '',
  copper text not null default '',
  silver text not null default '',
  gold text not null default '',
  modifiers text not null default '',
  updated_at timestamptz not null default now()
);

create table public.character_items (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  item_name text not null default '',
  details text not null default '',
  quantity numeric,
  is_equipped boolean not null default false,
  durability_current numeric,
  durability_max numeric,
  created_at timestamptz not null default now()
);

create index character_items_character_id_idx on public.character_items (character_id);

create table public.character_conditions (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  condition_name text not null default '',
  intensity text not null default '',
  details text not null default '',
  created_at timestamptz not null default now()
);

create index character_conditions_character_id_idx on public.character_conditions (character_id);

create table public.gm_notes (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete restrict,
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index gm_notes_character_created_idx on public.gm_notes (character_id, created_at);

alter table public.characters enable row level security;
alter table public.character_player_data enable row level security;
alter table public.character_items enable row level security;
alter table public.character_conditions enable row level security;
alter table public.gm_notes enable row level security;

revoke all on public.characters, public.character_player_data, public.character_items,
  public.character_conditions, public.gm_notes from anon;
grant select, insert, update, delete on public.characters, public.character_player_data,
  public.character_items, public.character_conditions, public.gm_notes to authenticated;

create policy characters_master_all
on public.characters
for all to authenticated
using ((select public.current_profile_role()) = 'mestre')
with check (
  (select public.current_profile_role()) = 'mestre'
  and created_by = (select auth.uid())
  and (
    player_id is null
    or exists (
      select 1 from public.profiles as p
      where p.id = player_id and p.role = 'jogador'
    )
  )
);

create policy characters_player_select_linked_pj
on public.characters
for select to authenticated
using (
  character_type = 'pj'
  and player_id = (select auth.uid())
  and (select public.current_profile_role()) = 'jogador'
);

create policy character_player_data_access
on public.character_player_data
for all to authenticated
using (
  (select public.current_profile_role()) = 'mestre'
  or exists (
    select 1 from public.characters as c
    where c.id = character_id
      and c.character_type = 'pj'
      and c.player_id = (select auth.uid())
      and (select public.current_profile_role()) = 'jogador'
  )
)
with check (
  (select public.current_profile_role()) = 'mestre'
  or exists (
    select 1 from public.characters as c
    where c.id = character_id
      and c.character_type = 'pj'
      and c.player_id = (select auth.uid())
      and (select public.current_profile_role()) = 'jogador'
  )
);

create policy character_items_access
on public.character_items
for all to authenticated
using (
  (select public.current_profile_role()) = 'mestre'
  or exists (
    select 1 from public.characters as c
    where c.id = character_id
      and c.character_type = 'pj'
      and c.player_id = (select auth.uid())
      and (select public.current_profile_role()) = 'jogador'
  )
)
with check (
  (select public.current_profile_role()) = 'mestre'
  or exists (
    select 1 from public.characters as c
    where c.id = character_id
      and c.character_type = 'pj'
      and c.player_id = (select auth.uid())
      and (select public.current_profile_role()) = 'jogador'
  )
);

create policy character_conditions_access
on public.character_conditions
for all to authenticated
using (
  (select public.current_profile_role()) = 'mestre'
  or exists (
    select 1 from public.characters as c
    where c.id = character_id
      and c.character_type = 'pj'
      and c.player_id = (select auth.uid())
      and (select public.current_profile_role()) = 'jogador'
  )
)
with check (
  (select public.current_profile_role()) = 'mestre'
  or exists (
    select 1 from public.characters as c
    where c.id = character_id
      and c.character_type = 'pj'
      and c.player_id = (select auth.uid())
      and (select public.current_profile_role()) = 'jogador'
  )
);

create policy gm_notes_master_select
on public.gm_notes
for select to authenticated
using ((select public.current_profile_role()) = 'mestre');

create policy gm_notes_master_insert
on public.gm_notes
for insert to authenticated
with check (
  (select public.current_profile_role()) = 'mestre'
  and author_id = (select auth.uid())
);

create policy gm_notes_master_update
on public.gm_notes
for update to authenticated
using ((select public.current_profile_role()) = 'mestre')
with check ((select public.current_profile_role()) = 'mestre');

create policy gm_notes_master_delete
on public.gm_notes
for delete to authenticated
using ((select public.current_profile_role()) = 'mestre');

-- One RPC saves the main row and related data in a single PostgreSQL transaction.
-- It is SECURITY INVOKER: grants and the RLS policies above remain authoritative.
create or replace function public.save_character_bundle(
  p_character_id uuid default null,
  p_character jsonb default null,
  p_player_data jsonb default null,
  p_items jsonb default null,
  p_conditions jsonb default null,
  p_gm_notes jsonb default null
)
returns uuid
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
      update public.characters
      set player_id = v_player_id,
          character_type = coalesce(nullif(p_character ->> 'character_type', ''), character_type),
          status = coalesce(nullif(p_character ->> 'status', ''), status),
          name = coalesce(p_character ->> 'name', ''),
          age = p_character ->> 'age',
          mechanical_data = v_mechanical_data,
          updated_at = now()
      where id = p_character_id;

      if not found then
        raise exception 'Character not found or update not authorized.' using errcode = '42501';
      end if;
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

  return v_character_id;
end;
$$;

revoke all on function public.save_character_bundle(uuid, jsonb, jsonb, jsonb, jsonb, jsonb)
  from public, anon;
grant execute on function public.save_character_bundle(uuid, jsonb, jsonb, jsonb, jsonb, jsonb)
  to authenticated;
