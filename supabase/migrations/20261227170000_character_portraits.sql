-- Private portrait storage with one stable object key per character.
-- The bucket configuration is enforced without deleting any stored objects.

alter table public.character_player_data
  add column portrait_path text;

alter table public.character_player_data
  add constraint character_player_data_portrait_path_matches_character
  check (portrait_path is null or portrait_path = character_id::text || '/portrait');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'character-portraits',
  'character-portraits',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy character_portraits_access_authorized_characters
on storage.objects
for all to authenticated
using (
  bucket_id = 'character-portraits'
  and exists (
    select 1
    from public.characters as c
    where c.id::text || '/portrait' = name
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
    where c.id::text || '/portrait' = name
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
