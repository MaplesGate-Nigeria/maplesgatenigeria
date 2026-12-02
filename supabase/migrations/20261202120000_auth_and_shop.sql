-- Staff profiles + shop catalogue (products, categories, shop settings).
-- RLS is on for every table. The public (anon) role can read only published products, categories and the shop
-- settings. Writes need a staff role in app_metadata (set server-side only), an AAL2 session (TOTP verified) and an
-- active profile, so a stolen password alone can't change the catalogue.

create extension if not exists pgcrypto;

-- Helpers live in a schema the Data API doesn't expose.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------------------------------------------
-- Profiles (one per auth user)
-- ---------------------------------------------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(split_part(coalesce(new.email, ''), '@', 1), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Role from the verified JWT (app_metadata can only be written with the service role).
create or replace function private.jwt_role()
returns text
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')
$$;

-- Staff with an MFA-verified session and an active profile, limited to the given roles.
create or replace function private.is_staff(roles text[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    private.jwt_role() = any (roles)
    and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_active)
$$;

grant execute on function private.jwt_role() to authenticated;
grant execute on function private.is_staff(text[]) to authenticated;

create policy "Users read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Admins read all profiles"
  on public.profiles for select to authenticated
  using ((select private.is_staff(array['admin'])));

-- ---------------------------------------------------------------------------------------------------------------
-- Shared trigger: updated_at
-- ---------------------------------------------------------------------------------------------------------------
create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------------------------------------------------
-- Product categories
-- ---------------------------------------------------------------------------------------------------------------
create table public.product_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name text not null check (char_length(name) between 1 and 80),
  division text not null check (division in ('solar', 'power', 'machinery', 'agriculture')),
  description text check (char_length(description) <= 500),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.product_categories enable row level security;

create trigger product_categories_touch before update on public.product_categories
  for each row execute function private.touch_updated_at();

create policy "Anyone reads categories"
  on public.product_categories for select to anon, authenticated
  using (true);

create policy "Editors insert categories"
  on public.product_categories for insert to authenticated
  with check ((select private.is_staff(array['admin', 'editor'])));

create policy "Editors update categories"
  on public.product_categories for update to authenticated
  using ((select private.is_staff(array['admin', 'editor'])))
  with check ((select private.is_staff(array['admin', 'editor'])));

create policy "Editors delete categories"
  on public.product_categories for delete to authenticated
  using ((select private.is_staff(array['admin', 'editor'])));

-- ---------------------------------------------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  name text not null check (char_length(name) between 1 and 160),
  summary text check (char_length(summary) <= 300),
  description text check (char_length(description) <= 10000), -- plain text; blank lines split paragraphs
  division text not null check (division in ('solar', 'power', 'machinery', 'agriculture')),
  category_id uuid references public.product_categories (id) on delete set null,
  brand text check (char_length(brand) <= 80),
  price_ngn bigint check (price_ngn >= 0),
  price_on_request boolean not null default true,
  stock_status text not null default 'in_stock'
    check (stock_status in ('in_stock', 'low_stock', 'out_of_stock', 'on_order')),
  specs jsonb not null default '[]'::jsonb check (jsonb_typeof(specs) = 'array'),   -- [{key, value, unit?}]
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'), -- [{key, alt, width, height}]
  datasheet jsonb check (datasheet is null or jsonb_typeof(datasheet) = 'object'),   -- {key, name, size}
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  seo_title text check (char_length(seo_title) <= 70),
  seo_description text check (char_length(seo_description) <= 160),
  sort_order integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  constraint products_price_present check (price_on_request or price_ngn is not null)
);
alter table public.products enable row level security;

create index products_status_division_idx on public.products (status, division, sort_order);
create index products_category_idx on public.products (category_id);

create or replace function private.products_stamp()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := auth.uid();
  end if;
  new.updated_by := auth.uid();
  new.updated_at := now();
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create trigger products_stamp before insert or update on public.products
  for each row execute function private.products_stamp();

create policy "Anyone reads published products"
  on public.products for select to anon, authenticated
  using (status = 'published');

create policy "Editors read all products"
  on public.products for select to authenticated
  using ((select private.is_staff(array['admin', 'editor'])));

create policy "Editors insert products"
  on public.products for insert to authenticated
  with check ((select private.is_staff(array['admin', 'editor'])));

create policy "Editors update products"
  on public.products for update to authenticated
  using ((select private.is_staff(array['admin', 'editor'])))
  with check ((select private.is_staff(array['admin', 'editor'])));

create policy "Editors delete products"
  on public.products for delete to authenticated
  using ((select private.is_staff(array['admin', 'editor'])));

-- ---------------------------------------------------------------------------------------------------------------
-- Shop settings (single row)
-- ---------------------------------------------------------------------------------------------------------------
create table public.shop_settings (
  id boolean primary key default true check (id),
  shop_mode text not null default 'catalog' check (shop_mode in ('comingSoon', 'catalog')),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
alter table public.shop_settings enable row level security;

insert into public.shop_settings (id) values (true);

create trigger shop_settings_touch before update on public.shop_settings
  for each row execute function private.touch_updated_at();

create policy "Anyone reads shop settings"
  on public.shop_settings for select to anon, authenticated
  using (true);

create policy "Admins update shop settings"
  on public.shop_settings for update to authenticated
  using ((select private.is_staff(array['admin'])))
  with check ((select private.is_staff(array['admin'])));

-- ---------------------------------------------------------------------------------------------------------------
-- Grants (RLS still decides which rows)
-- ---------------------------------------------------------------------------------------------------------------
revoke all on public.profiles, public.product_categories, public.products, public.shop_settings from anon, authenticated;
grant select on public.product_categories, public.products, public.shop_settings to anon;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.product_categories, public.products to authenticated;
grant select, update (shop_mode, updated_by) on public.shop_settings to authenticated;
