-- Incremento 04.4.1: the Incremento 04.4 trigger restrictions conflicted with
-- the approved player-editable matrix. Keep the installed trigger binding but
-- make it pass values through unchanged for every role. Existing RLS policies,
-- ownership checks, grants, and the SECURITY INVOKER save RPC remain in force.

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
