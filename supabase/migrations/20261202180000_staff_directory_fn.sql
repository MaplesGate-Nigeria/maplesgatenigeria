-- Staff directory in one query for the admin's Users module. The Auth admin API's listUsers took ~5s for a handful
-- of accounts, plus one MFA call per person; this reads auth.users, auth.mfa_factors and profiles together.
-- Callable only with the service role (the server, after the DAL has confirmed an admin): execute is revoked from
-- public, anon and authenticated.

create or replace function public.admin_staff_directory(target uuid default null)
returns table (
  id uuid,
  email text,
  display_name text,
  role text,
  is_active boolean,
  two_step boolean,
  last_sign_in_at timestamptz,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    u.id,
    u.email::text,
    p.display_name,
    p.role,
    coalesce(p.is_active, true),
    exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.factor_type = 'totp' and f.status = 'verified'),
    u.last_sign_in_at,
    u.created_at
  from auth.users u
  left join public.profiles p on p.id = u.id
  where target is null or u.id = target
$$;

revoke all on function public.admin_staff_directory(uuid) from public, anon, authenticated;
grant execute on function public.admin_staff_directory(uuid) to service_role;
