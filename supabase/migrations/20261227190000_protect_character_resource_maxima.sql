-- Players may update current resources, but the master owns their maxima.
-- Keep the existing RLS policy and transactional save RPC as the access boundary.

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
    else
      new.pv_max := old.pv_max;
      new.pe_max := old.pe_max;
      new.pm_max := old.pm_max;
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.protect_player_character_resource_maxima() from public, anon;
grant execute on function public.protect_player_character_resource_maxima() to authenticated;

create trigger protect_player_character_resource_maxima
before insert or update on public.character_player_data
for each row execute function public.protect_player_character_resource_maxima();
