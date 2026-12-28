-- A linked player may update all fields of their own linked PJ ficha. The trigger
-- protects only administrative identity, lifecycle and ownership fields; name,
-- age and mechanical_data remain editable. Player data, inventory and conditions
-- keep their existing per-character RLS policies.

create policy characters_player_update_own_linked_pj
on public.characters
for update to authenticated
using (
  character_type = 'pj'
  and player_id = (select auth.uid())
  and (select public.current_profile_role()) = 'jogador'
)
with check (
  character_type = 'pj'
  and player_id = (select auth.uid())
  and (select public.current_profile_role()) = 'jogador'
);

create or replace function public.protect_player_character_admin_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select public.current_profile_role()) = 'jogador' then
    new.id := old.id;
    new.created_by := old.created_by;
    new.player_id := old.player_id;
    new.character_type := old.character_type;
    new.status := old.status;
    new.created_at := old.created_at;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

revoke all on function public.protect_player_character_admin_fields() from public, anon;
grant execute on function public.protect_player_character_admin_fields() to authenticated;

-- The 20261227190000 trigger previously froze PV/PE/PM maxima. Player data is
-- now fully editable for the linked owner, so keep its trigger binding but
-- remove the old field overrides as part of this final permissions migration.
create or replace function public.protect_player_character_resource_maxima()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  return new;
end;
$$;

revoke all on function public.protect_player_character_resource_maxima() from public, anon;
grant execute on function public.protect_player_character_resource_maxima() to authenticated;

drop trigger if exists protect_player_character_admin_fields on public.characters;
create trigger protect_player_character_admin_fields
before update on public.characters
for each row execute function public.protect_player_character_admin_fields();
