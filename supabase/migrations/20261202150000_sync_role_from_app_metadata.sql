-- Keep profiles.role in step with app_metadata.role.
-- Supabase applies app_metadata in an update after the auth.users insert (createUser, generateLink + updateUserById,
-- the Supabase dashboard), so the insert trigger alone never sees the role. This copies it across on every change,
-- so any service-role path that sets app_metadata.role (the staff:invite script, the dashboard, the Users module)
-- also sets the role that RLS and the DAL read. Removing the role from app_metadata removes access.

create or replace function private.sync_role_from_app_metadata()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set role = case when new.raw_app_meta_data ->> 'role' in ('admin', 'editor') then new.raw_app_meta_data ->> 'role' end
  where id = new.id
    and role is distinct from (case when new.raw_app_meta_data ->> 'role' in ('admin', 'editor') then new.raw_app_meta_data ->> 'role' end);
  return new;
end;
$$;

create trigger on_auth_user_role_changed
  after update of raw_app_meta_data on auth.users
  for each row
  when (old.raw_app_meta_data ->> 'role' is distinct from new.raw_app_meta_data ->> 'role')
  execute function private.sync_role_from_app_metadata();

-- Catch up anyone created between the previous migration and this one.
update public.profiles p
set role = u.raw_app_meta_data ->> 'role'
from auth.users u
where u.id = p.id
  and p.role is null
  and u.raw_app_meta_data ->> 'role' in ('admin', 'editor');
