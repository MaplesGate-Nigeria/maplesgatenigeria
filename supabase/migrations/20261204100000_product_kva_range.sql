-- Power rating for generators (owner, 2026-12-04: a kVA range slider on Diesel Generators and Gas Generators in /shop).
-- A range rather than one number, because some products are a type sold across many sizes ("Open-type diesel
-- generators", 10 to 2,000 kVA) while others are one model (min = max, e.g. 200 kVA). Both are null for products
-- without a rating, and set together or not at all. Ratings are entered by staff from real datasheets; none are seeded.
alter table public.products
  add column kva_min numeric(7, 1),
  add column kva_max numeric(7, 1),
  add constraint products_kva_range check (
    (kva_min is null and kva_max is null)
    or (kva_min > 0 and kva_max >= kva_min and kva_max <= 100000)
  );

comment on column public.products.kva_min is 'Smallest power rating offered, in kVA (null: not rated).';
comment on column public.products.kva_max is 'Largest power rating offered, in kVA (equals kva_min for a single model).';
