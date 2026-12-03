-- Enquiries: everything visitors send through the website's forms (owner, 2026-12-03). Two kinds for now:
-- · contact: the Contact page form (name, email, phone, message)
-- · quote:   the "Request a quote" modal on product pages, with follow-up details (quantity, delivery location,
--            timeline, preferred contact) kept in `details`
-- Rows are inserted only by the server (service role) after validation, Turnstile and rate limiting, so neither anon
-- nor authenticated users get an insert policy. Staff (admin or editor, AAL2, active) read and update them in the
-- admin's Enquiries module; only admins delete. RLS is on.

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact', 'quote')),
  status text not null default 'new' check (status in ('new', 'in_progress', 'closed')),

  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320),
  phone text check (char_length(phone) <= 60),
  company text check (char_length(company) <= 200),
  message text check (char_length(message) <= 5000),

  -- Quote requests: the product asked about (kept as a snapshot too, so the enquiry still reads right if the product
  -- is renamed or deleted) and the follow-up answers.
  product_id uuid references public.products (id) on delete set null,
  product_name text check (char_length(product_name) <= 300),
  product_slug text check (char_length(product_slug) <= 300),
  details jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),

  -- Where it came from. The IP is stored only as a keyed hash (for rate limiting), never in the clear.
  source_path text check (char_length(source_path) <= 500),
  ip_hash text check (char_length(ip_hash) <= 128),
  user_agent text check (char_length(user_agent) <= 500),

  -- Staff follow-up
  staff_note text check (char_length(staff_note) <= 5000),
  handled_by uuid references public.profiles (id) on delete set null,
  handled_at timestamptz,
  notified_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;

create index enquiries_created_at_idx on public.enquiries (created_at desc);
create index enquiries_status_idx on public.enquiries (status, created_at desc);
create index enquiries_ip_recent_idx on public.enquiries (ip_hash, created_at desc);

create or replace function private.enquiries_stamp()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger enquiries_stamp
  before update on public.enquiries
  for each row execute function private.enquiries_stamp();

create policy "Staff read enquiries"
  on public.enquiries for select to authenticated
  using ((select private.is_staff(array['admin', 'editor'])));

create policy "Staff update enquiries"
  on public.enquiries for update to authenticated
  using ((select private.is_staff(array['admin', 'editor'])))
  with check ((select private.is_staff(array['admin', 'editor'])));

create policy "Admins delete enquiries"
  on public.enquiries for delete to authenticated
  using ((select private.is_staff(array['admin'])));

-- Staff may change only the follow-up columns; what the visitor sent stays as sent.
revoke update on public.enquiries from authenticated;
grant update (status, staff_note, handled_by, handled_at) on public.enquiries to authenticated;
revoke insert on public.enquiries from anon, authenticated;

-- Emails of the active admins, for the new-enquiry notification. Service role only (the server calls it after
-- storing an enquiry).
create or replace function public.admin_notification_emails()
returns table (email text, display_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select u.email::text, p.display_name
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.role = 'admin' and p.is_active and u.email is not null
$$;

revoke all on function public.admin_notification_emails() from public, anon, authenticated;
grant execute on function public.admin_notification_emails() to service_role;
