-- User profiles and role access for Crônicas de Erberus.
-- Role changes are deliberately not available to authenticated clients.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'jogador'
    constraint profiles_role_check check (role in ('mestre', 'jogador')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles as p
  where p.id = (select auth.uid())
  limit 1;
$$;

revoke all on function public.current_profile_role() from public;
revoke all on function public.current_profile_role() from anon;
grant execute on function public.current_profile_role() to authenticated;

create policy "Profiles are visible to their owner and the master"
on public.profiles
for select
to authenticated
using (
  id = (select auth.uid())
  or (select public.current_profile_role()) = 'mestre'
);

-- No INSERT, UPDATE, or DELETE grants/policies are given to authenticated users.
-- This prevents users from assigning or changing their own role.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'jogador');

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute function public.handle_new_auth_user();
