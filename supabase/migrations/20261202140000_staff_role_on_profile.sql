-- Staff role moves onto the profile, so the admin's Users module takes effect at once.
-- Before: RLS read the role from the JWT (app_metadata.role), which only changes when the access token refreshes
-- (up to an hour), so a demoted admin kept admin rights until then. Now `profiles.role` is the source of truth for
-- RLS and the DAL; app_metadata.role is still written alongside it (the sign-in step uses it before a profile read).
-- `role` can only be written with the service role: authenticated users have SELECT only on profiles.

alter table public.profiles
  add column role text check (role in ('admin', 'editor'));

-- Backfill from the role each existing account already has.
update public.profiles p
set role = u.raw_app_meta_data ->> 'role'
from auth.users u
where u.id = p.id
  and u.raw_app_meta_data ->> 'role' in ('admin', 'editor');

-- New accounts pick up a role set at creation time (e.g. createUser with app_metadata).
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    case when new.raw_app_meta_data ->> 'role' in ('admin', 'editor') then new.raw_app_meta_data ->> 'role' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Staff with an MFA-verified session and an active profile whose role is in the list. The JWT role is no longer
-- consulted, so role changes, suspensions and deletions apply on the very next request.
create or replace function private.is_staff(roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_active and p.role = any (roles)
    )
$$;
