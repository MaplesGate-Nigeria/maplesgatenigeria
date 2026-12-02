-- One way to group products: categories (owner, 2026-12-02: "division and category clash in products... maintain
-- one, preferably category"). The four fixed divisions become the starting categories (they are Maplesgate's real
-- product lines, the same ones the live site lists), existing products move into the matching category, and the
-- division columns go. Editors can rename, reorder, add or remove categories in the admin.

insert into public.product_categories (slug, name, division, sort_order)
values
  ('solar', 'Solar', 'solar', 10),
  ('power-generating-sets', 'Power Generating Sets', 'power', 20),
  ('equipment-machinery', 'Equipment & Machinery', 'machinery', 30),
  ('agricultural-equipment', 'Agricultural Equipment', 'agriculture', 40)
on conflict (slug) do nothing;

update public.products p
set category_id = c.id
from public.product_categories c
where p.category_id is null
  and c.slug = case p.division
    when 'solar' then 'solar'
    when 'power' then 'power-generating-sets'
    when 'machinery' then 'equipment-machinery'
    when 'agriculture' then 'agricultural-equipment'
  end;

drop index if exists public.products_status_division_idx;
alter table public.products drop column division;
alter table public.product_categories drop column division;

create index products_status_category_idx on public.products (status, category_id, sort_order);
