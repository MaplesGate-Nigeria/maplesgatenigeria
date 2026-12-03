-- Deleting products and categories is admin only (owner, 2026-12-03). Editors keep insert and update, and archive a
-- product instead of deleting it. Enquiry deletes were already admin only.

drop policy if exists "Editors delete products" on public.products;
create policy "Admins delete products"
  on public.products for delete to authenticated
  using ((select private.is_staff(array['admin'])));

drop policy if exists "Editors delete categories" on public.product_categories;
create policy "Admins delete categories"
  on public.product_categories for delete to authenticated
  using ((select private.is_staff(array['admin'])));
