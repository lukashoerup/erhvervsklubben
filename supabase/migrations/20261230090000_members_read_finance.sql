-- Members read `fines` and `payments`: the policies production already has.
--
-- Lukas, 2026-07-27: the accounts are the members' (§8), so /oekonomi became a member
-- page. The policies were changed in production that day and never committed, so a
-- database rebuilt from this folder still had 20260726180000's admin-only rule and
-- showed every member an empty club account. Found 2026-12-30 by comparing pg_policies.
--
-- Changes nothing in production: the end state below is what `pg_policies` answers
-- there today, name for name. Re-runnable. Writing stays with the admins.

drop policy if exists "Admins manage fines" on public.fines;
drop policy if exists "Admins write fines" on public.fines;
drop policy if exists "Members read fines" on public.fines;
create policy "Members read fines"
  on public.fines for select to authenticated using (true);
create policy "Admins write fines"
  on public.fines for all to authenticated
  using (get_user_role(auth.uid()) = 'admin'::user_role)
  with check (get_user_role(auth.uid()) = 'admin'::user_role);

drop policy if exists "Admins manage payments" on public.payments;
drop policy if exists "Admins write payments" on public.payments;
drop policy if exists "Members read payments" on public.payments;
create policy "Members read payments"
  on public.payments for select to authenticated using (true);
create policy "Admins write payments"
  on public.payments for all to authenticated
  using (get_user_role(auth.uid()) = 'admin'::user_role)
  with check (get_user_role(auth.uid()) = 'admin'::user_role);
