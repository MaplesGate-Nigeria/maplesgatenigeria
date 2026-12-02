-- Subcategories: one optional level under a top-level category (e.g. Equipment & Machinery › Lifting Equipment), so
-- the 2026 company profile's product groups map cleanly. Still one concept ("category") and one picker for editors.
-- Depth is capped at two: a parent must itself be top-level, and a category that has subcategories can't be moved
-- under another one. Deleting a parent is blocked while it still has subcategories.

alter table public.product_categories
  add column parent_id uuid references public.product_categories (id) on delete restrict,
  add constraint product_categories_not_own_parent check (parent_id is null or parent_id <> id);

create index product_categories_parent_idx on public.product_categories (parent_id);

create or replace function private.check_category_depth()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.parent_id is not null then
    if exists (select 1 from public.product_categories c where c.id = new.parent_id and c.parent_id is not null) then
      raise exception 'A subcategory can''t have its own subcategories.' using errcode = '23514';
    end if;
    if exists (select 1 from public.product_categories c where c.parent_id = new.id) then
      raise exception 'This category has subcategories, so it must stay top-level.' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

create trigger product_categories_depth
  before insert or update of parent_id on public.product_categories
  for each row execute function private.check_category_depth();
