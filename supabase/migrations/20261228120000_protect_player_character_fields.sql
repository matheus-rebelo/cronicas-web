-- Keep the established player-save RPC, while protecting fields that are
-- master-controlled even when a player calls the RPC or writes the table directly.
-- RLS policies and table grants are intentionally unchanged.

create or replace function public.protect_player_character_resource_maxima()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select public.current_profile_role()) = 'jogador' then
    if tg_op = 'INSERT' then
      new.pv_max := '';
      new.pe_max := '';
      new.pm_max := '';
      new.realm_origin := '';
      new.moral_current := '';
      new.modifiers := '';
    else
      new.pv_max := old.pv_max;
      new.pe_max := old.pe_max;
      new.pm_max := old.pm_max;
      new.realm_origin := old.realm_origin;
      new.moral_current := old.moral_current;
      new.modifiers := old.modifiers;
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.protect_player_character_resource_maxima() from public, anon;
grant execute on function public.protect_player_character_resource_maxima() to authenticated;
