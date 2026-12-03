-- Website analytics, built in and cookieless (owner, 2026-12-03: no GA4, no consent banner).
-- Every public page view is written by the server (service role) from /api/collect. No cookies and no raw IPs:
-- `visitor` is an HMAC of (Lagos date, IP, user agent) with a server secret, so a visitor can be counted once per
-- day but never followed across days or identified. Staff (admin or editor, AAL2, active) read; nobody else can.

create table public.page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path text not null check (char_length(path) between 1 and 300 and left(path, 1) = '/'),
  product_slug text check (product_slug ~ '^[a-z0-9-]{1,120}$'),
  visitor text not null check (char_length(visitor) = 32),
  referrer_host text check (char_length(referrer_host) <= 200),
  utm_source text check (char_length(utm_source) <= 100),
  utm_medium text check (char_length(utm_medium) <= 100),
  utm_campaign text check (char_length(utm_campaign) <= 100),
  country text check (country ~ '^[A-Z]{2}$'),
  device text check (device in ('mobile', 'tablet', 'desktop'))
);

create index page_views_created_at_idx on public.page_views (created_at);
create index page_views_product_idx on public.page_views (product_slug, created_at) where product_slug is not null;

alter table public.page_views enable row level security;

create policy "Staff read page views"
  on public.page_views for select to authenticated
  using ((select private.is_staff(array['admin', 'editor'])));

revoke insert, update, delete on public.page_views from anon, authenticated;

-- One call returns the whole report for the last p_days days (Lagos calendar days, today included), plus the same
-- totals for the period before it. Security invoker: RLS still applies, and non-staff are refused outright.
-- "visits" = distinct visitors per day, summed (cookieless, so the same person on two days counts twice).
create or replace function public.analytics_report(p_days int)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  tz constant text := 'Africa/Lagos';
  days int := least(greatest(coalesce(p_days, 30), 1), 366);
  today date := (now() at time zone tz)::date;
  since timestamptz := ((today - (days - 1))::timestamp at time zone tz);
  prev_since timestamptz := ((today - (2 * days - 1))::timestamp at time zone tz);
  result jsonb;
begin
  if not (select private.is_staff(array['admin', 'editor'])) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;

  with v as (
    select pv.*, (pv.created_at at time zone tz)::date as d
    from public.page_views pv
    where pv.created_at >= since
  ),
  pv_prev as (
    select pv.*, (pv.created_at at time zone tz)::date as d
    from public.page_views pv
    where pv.created_at >= prev_since and pv.created_at < since
  ),
  q as (
    select e.product_slug, e.created_at
    from public.enquiries e
    where e.kind = 'quote' and e.created_at >= prev_since
  ),
  prod_views as (
    select product_slug, count(*) as views, count(distinct (d, visitor)) as visits
    from v where product_slug is not null group by product_slug
  ),
  prod_quotes as (
    select product_slug, count(*) as quotes
    from q where created_at >= since and product_slug is not null group by product_slug
  )
  select jsonb_build_object(
    'days', days,
    'since', since,
    'views', (select count(*) from v),
    'visits', (select count(*) from (select distinct d, visitor from v) x),
    'productViews', (select count(*) from v where product_slug is not null),
    'productVisits', (select count(*) from (select distinct d, visitor, product_slug from v where product_slug is not null) x),
    'quotes', (select count(*) from q where created_at >= since),
    'prev', jsonb_build_object(
      'views', (select count(*) from pv_prev),
      'visits', (select count(*) from (select distinct d, visitor from pv_prev) x),
      'productViews', (select count(*) from pv_prev where product_slug is not null),
      'quotes', (select count(*) from q where created_at < since)
    ),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object('day', g.day, 'views', coalesce(c.views, 0), 'visits', coalesce(c.visits, 0)) order by g.day), '[]'::jsonb)
      from generate_series(today - (days - 1), today, interval '1 day') as g(day)
      left join (
        select d, count(*) as views, count(distinct visitor) as visits from v group by d
      ) c on c.d = g.day::date
    ),
    'pages', (
      select coalesce(jsonb_agg(t order by t.views desc, t.path), '[]'::jsonb) from (
        select path, count(*) as views, count(distinct (d, visitor)) as visits
        from v group by path order by count(*) desc, path limit 12
      ) t
    ),
    'products', (
      select coalesce(jsonb_agg(t order by t.views desc, t.quotes desc, t.name), '[]'::jsonb) from (
        select
          coalesce(pv.product_slug, pq.product_slug) as slug,
          coalesce(p.name, coalesce(pv.product_slug, pq.product_slug)) as name,
          p.id,
          coalesce(pv.views, 0) as views,
          coalesce(pv.visits, 0) as visits,
          coalesce(pq.quotes, 0) as quotes
        from prod_views pv
        full join prod_quotes pq on pq.product_slug = pv.product_slug
        left join public.products p on p.slug = coalesce(pv.product_slug, pq.product_slug)
        order by coalesce(pv.views, 0) desc, coalesce(pq.quotes, 0) desc
        limit 20
      ) t
    ),
    'referrers', (
      select coalesce(jsonb_agg(t order by t.visits desc, t.source), '[]'::jsonb) from (
        select coalesce(referrer_host, '(direct or unknown)') as source, count(distinct (d, visitor)) as visits
        from v group by 1 order by 2 desc, 1 limit 8
      ) t
    ),
    'campaigns', (
      select coalesce(jsonb_agg(t order by t.visits desc), '[]'::jsonb) from (
        select utm_source as source, utm_medium as medium, utm_campaign as campaign, count(distinct (d, visitor)) as visits
        from v where utm_source is not null group by 1, 2, 3 order by 4 desc limit 8
      ) t
    ),
    'countries', (
      select coalesce(jsonb_agg(t order by t.visits desc, t.country), '[]'::jsonb) from (
        select coalesce(country, '??') as country, count(distinct (d, visitor)) as visits
        from v group by 1 order by 2 desc, 1 limit 8
      ) t
    ),
    'devices', (
      select coalesce(jsonb_agg(t order by t.visits desc), '[]'::jsonb) from (
        select coalesce(device, 'desktop') as device, count(distinct (d, visitor)) as visits
        from v group by 1
      ) t
    )
  ) into result;

  return result;
end;
$$;

revoke all on function public.analytics_report(int) from public, anon;
grant execute on function public.analytics_report(int) to authenticated;
