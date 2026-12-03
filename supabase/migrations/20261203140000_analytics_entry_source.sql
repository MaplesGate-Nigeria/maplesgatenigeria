-- Analytics fixes: the daily series returns plain dates (generate_series over dates yields timestamps), and each
-- visit's source (referrer, campaign) comes from its first page view only, so a visit that arrived from Google and
-- then opened more pages counts once, under Google, not also under "direct".

create or replace function public.analytics_report(p_days int, p_scope text default 'site')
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
  shop_only boolean := p_scope = 'shop';
  result jsonb;
begin
  if not (select private.is_staff(array['admin', 'editor'])) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;

  with v as (
    select pv.*, (pv.created_at at time zone tz)::date as d
    from public.page_views pv
    where pv.created_at >= since
      and (not shop_only or pv.path = '/shop' or pv.path like '/shop/%')
  ),
  pv_prev as (
    select pv.*, (pv.created_at at time zone tz)::date as d
    from public.page_views pv
    where pv.created_at >= prev_since and pv.created_at < since
      and (not shop_only or pv.path = '/shop' or pv.path like '/shop/%')
  ),
  q as (
    select e.product_slug, e.created_at
    from public.enquiries e
    where e.kind = 'quote' and e.created_at >= prev_since
  ),
  -- the first view of each visit (one visitor, one day) carries its source
  entries as (
    select distinct on (d, visitor) d, visitor, referrer_host, utm_source, utm_medium, utm_campaign
    from v order by d, visitor, created_at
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
    'scope', case when shop_only then 'shop' else 'site' end,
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
      select coalesce(jsonb_agg(jsonb_build_object('day', g.day::date, 'views', coalesce(c.views, 0), 'visits', coalesce(c.visits, 0)) order by g.day), '[]'::jsonb)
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
        select coalesce(referrer_host, '(direct or unknown)') as source, count(*) as visits
        from entries group by 1 order by 2 desc, 1 limit 8
      ) t
    ),
    'campaigns', (
      select coalesce(jsonb_agg(t order by t.visits desc), '[]'::jsonb) from (
        select utm_source as source, utm_medium as medium, utm_campaign as campaign, count(*) as visits
        from entries where utm_source is not null group by 1, 2, 3 order by 4 desc limit 8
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

revoke all on function public.analytics_report(int, text) from public, anon;
grant execute on function public.analytics_report(int, text) to authenticated;
