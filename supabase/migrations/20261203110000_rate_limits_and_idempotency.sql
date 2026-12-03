-- 1. Rate limiting that works without Upstash (owner, 2026-12-03: every publicly reachable write point is rate
--    limited). src/lib/ratelimit.ts uses Upstash Redis when it's configured and this Postgres counter otherwise, so
--    sign-in, password reset, MFA, the auth links and the public forms are limited in every environment.
--    Fixed windows: one row per (hashed key, window). Rows expire with their window and are swept opportunistically.
-- 2. Idempotent enquiries: each form fill carries a client-generated key; a retry or double submit with the same key
--    stores nothing new (and sends no second email).

create table private.rate_limits (
  key text primary key,
  count integer not null default 0,
  expires_at timestamptz not null
);

-- Counts one hit and answers whether it is within the limit. Service role only.
create or replace function public.rate_limit_hit(p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  bucket bigint := floor(extract(epoch from now()) / p_window_seconds);
  k text := p_key || ':' || bucket;
  n integer;
begin
  insert into private.rate_limits as r (key, count, expires_at)
  values (k, 1, to_timestamp((bucket + 1) * p_window_seconds))
  on conflict (key) do update set count = r.count + 1
  returning r.count into n;

  -- Sweep expired windows now and then, so the table stays small.
  if random() < 0.02 then
    delete from private.rate_limits where expires_at < now();
  end if;

  return n <= p_limit;
end;
$$;

revoke all on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

alter table public.enquiries
  add column idempotency_key uuid unique;
