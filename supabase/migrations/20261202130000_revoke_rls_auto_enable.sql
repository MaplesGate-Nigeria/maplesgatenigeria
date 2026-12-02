-- Security advisor (anon/authenticated_security_definer_function_executable): the project's built-in
-- public.rls_auto_enable() helper is SECURITY DEFINER and callable through /rest/v1/rpc. It only needs to run as the
-- event trigger, so API roles lose EXECUTE.
do $$
begin
  if exists (select 1 from pg_proc where proname = 'rls_auto_enable' and pronamespace = 'public'::regnamespace) then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
