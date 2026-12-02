-- Staff choose their own preferred name during sign-up (the set-password step) and can change it later.
-- Column-level grant: authenticated users may update display_name only, and only on their own row. role and
-- is_active stay service-role-only, so nobody can raise their own access.

grant update (display_name) on public.profiles to authenticated;

create policy "Users update their own name"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
