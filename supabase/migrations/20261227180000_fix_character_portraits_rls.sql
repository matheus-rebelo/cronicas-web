-- Fix PostgreSQL name resolution in the character portrait policy.
-- Every authorization condition from the original policy is retained.

drop policy if exists character_portraits_access_authorized_characters
on storage.objects;

create policy character_portraits_access_authorized_characters
on storage.objects
for all to authenticated
using (
  bucket_id = 'character-portraits'
  and exists (
    select 1
    from public.characters as c
    where c.id::text || '/portrait' = storage.objects.name
      and (
        (select public.current_profile_role()) = 'mestre'
        or (
          c.character_type = 'pj'
          and c.player_id = (select auth.uid())
          and (select public.current_profile_role()) = 'jogador'
        )
      )
  )
)
with check (
  bucket_id = 'character-portraits'
  and exists (
    select 1
    from public.characters as c
    where c.id::text || '/portrait' = storage.objects.name
      and (
        (select public.current_profile_role()) = 'mestre'
        or (
          c.character_type = 'pj'
          and c.player_id = (select auth.uid())
          and (select public.current_profile_role()) = 'jogador'
        )
      )
  )
);
