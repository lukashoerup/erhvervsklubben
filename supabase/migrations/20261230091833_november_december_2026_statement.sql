-- November and December 2026 collected: nine of nine in both months.
-- Source: the account extract Lukas sent on 2026-12-30 (2 January to 30 December
-- 2026). The extract itself is not in this repository, which is public, and this
-- file holds month totals only: no names and no single transfers.
--
--   20.480  collected through October (the October row)
--   +1.800  November, nine x 200
--   +1.800  December, nine x 200
--   ------
--   24.080  collected through December
--     +200  dues for January 2027, paid on 30.12 and held out on purpose
--   ------
--   24.280  the account's saldo on 30.12.2026
--
-- bank_balance_kr is the account's balance on 30.11.2026 and on 30.12.2026, so it
-- includes the dues already paid ahead on those days.
--
-- Guarded on the club's own books, so a fresh stack or CI writes nothing, and on
-- conflict (month), so it applies exactly once. Then it reads itself back and rolls
-- back unless both rows and the total are right.

do $$
begin
  if (select count(*) from public.members) <> 10
     or (select coalesce(sum(amount_kr), 0) from public.payments
          where month <= date '2026-10-01') <> 20480 then
    raise notice 'november_december_2026_statement: not this club''s books, nothing written';
    return;
  end if;

  insert into public.payments (month, amount_kr, bank_balance_kr, note)
  values
    (date '2026-11-01', 1800, 22480,
     'Afstemt mod kontoudtog. Ni opkrævede à 200 kr., alle betalt. Saldoen 30.11.2026 var 22.480 kr., heraf 200 kr. betalt forud for december.'),
    (date '2026-12-01', 1800, 24280,
     'Afstemt mod kontoudtog til og med 30.12.2026. Ni opkrævede à 200 kr., alle betalt. Saldoen 30.12.2026 var 24.280 kr., heraf 200 kr. betalt forud for januar 2027.')
  on conflict (month) do nothing;

  if (select count(*) from public.payments
       where (month = date '2026-11-01' and amount_kr = 1800 and bank_balance_kr = 22480)
          or (month = date '2026-12-01' and amount_kr = 1800 and bank_balance_kr = 24280)) <> 2
     or (select sum(amount_kr) from public.payments
          where month <= date '2026-12-01') <> 24080 then
    raise exception 'november_december_2026_statement: the rows do not add up to 24.080 through December';
  end if;
end $$;
