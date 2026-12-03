-- Staff accounts are invite-only (owner, 2026-12-02): nobody may create an account through Google (or any other
-- provider). "Allow new users to sign up" is already off; this Before User Created hook enforces the same rule in the
-- database, so it still holds if that setting is ever switched back on. Only email accounts can be created (admin
-- invites and `npm run staff:invite`). Google stays usable as a sign-in method for staff who already have an account
-- under the same email.
-- Enabled in Auth config: hook_before_user_created_uri = pg-functions://postgres/public/hook_before_user_created

create or replace function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  provider text := event -> 'user' -> 'app_metadata' ->> 'provider';
begin
  if provider is distinct from 'email' then
    return jsonb_build_object(
      'error', jsonb_build_object(
        'http_code', 403,
        'message', 'Staff accounts are by invitation only. Ask an administrator for an invite.'
      )
    );
  end if;
  return '{}'::jsonb;
end;
$$;

revoke all on function public.hook_before_user_created(jsonb) from public, anon, authenticated;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
