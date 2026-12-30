# Erhvervsklubben — finance reconciliation and import plan

Investigation 2026-07-27. **Executed 2026-07-29 as T068 — see §11 for what was
actually written, what was refused, and where §8.2's "import nothing" verdict
was overtaken.** Sections 0–10 are the investigation as it stood on 2026-07-27
and are left unedited, because §11 is only readable against what it changed.

**Start at §16 if you want the current books.** The club's actual bank statement
arrived 2026-07-30 and supersedes the spreadsheet for every month it covers:
`payments` now holds 14 rows summing to **14.880 kr.**, reconciled to the
account, with **200 kr. outstanding** (Anders, July 2026, bank change). Sections
written against the sheet's 13.280 kr. are correct about the sheet and are no
longer current.

Sources:
- **Bank statement, all 90 transactions to 30.07.2026** —
  `Erhvervsklubkonto4086341662_20260730.csv`, the club's real ledger. See §16.
- Google Sheet **"Klubbens finanser"** `1vOyTgOqqme7ad6ttRdr0Pmfy4izjEMY5AVu0BduIwfE`,
  last modified **2026-06-09T15:43:55Z** (this date matters — see §5).
- Google Slides **"Aarsberetning_Erhvervsklubben"** — two copies exist,
  `1gOZWzlAr0nB93m1Pmwu02_B0ayTEziQHPN6_BLSnBR0` (created 2026-06-25 20:08) and
  `1FagzKE0V4_GeAazTXibB66zkjoAvcnO3uaZ6NmMeVVs` (created 2026-06-25 19:56).
  Both state the same figures.
- Supabase project `urlabzyihqrsdeasvrfe`.
- **Bank screenshot supplied by Lukas, taken 2026-07-27 17:58** — see §5.
- Repo, read-only: `docs/RULES.md`, `src/data/rules.ts`, `src/data/ledger.ts`.

---

## 0. The answer, first

**The 50 kr. is not an error and no money is missing.** Both numbers are correct
and they are measuring different things:

- **1.730 kr.** is Sheet2's total. Sheet2 breaks fines down per member across
  **five** Lead columns. It is the subtotal of five meetings.
- **1.780 kr.** is Sheet1's total, a live `SUM()` over a column that has **six**
  months with actual fines. The sixth — **Februar 26, 50 kr.** — has no Lead
  column in Sheet2, so Sheet2's grand total simply never counted it.

`1.730 + 50 = 1.780`. Sheet2 is not wrong; it is **incomplete**.

The decisive evidence is not the subtraction — it is a formula inside the sheet.
The February 2026 payment cell is not a typed number, it is
`=700+1545+235 → 2480`, and **1545 + 235 = 1780**. The club's own record of what
was actually transferred into the account says 1.780 kr. of fines was collected.
The 50 kr. was charged **and paid**. See §3.

So the annual report's **1.780 kr. is right**, and its **11.500 kr.** of
kontingent and **13.280 kr.** total are right too — all three fall straight out
of the sheet's own formulas (§3.4).

What is genuinely unknown is much smaller than "50 kr. is missing": **we do not
know whose fine the 50 kr. was.** That affects one member's fine history. It
affects nobody's balance, because it has already been paid.

---

## 1. How the sheet was read (this matters)

A plain-text rendering of this workbook is **actively misleading**, exactly as
suspected. `read_file_content` and the Drive metadata snippet both collapse empty
cells, so the Juni 25 row renders as six values for seven columns and the
Indbetalinger figure of 800 slides left into the *Forventede bøder* column.
Read that way, every month before Marts 26 appears to carry an expected-fines
figure it does not have.

The grid below was recovered by `download_file_content` with
`exportMimeType=application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`,
unzipping the `.xlsx` and parsing `xl/worksheets/sheet{1,2}.xml` with an XML
parser, using each cell's `r=` reference as authority.

**Warning for anyone repeating this:** a naive regex over `<c r=...>` silently
mis-attributes values, because empty cells are written self-closing
(`<c r="D2" s="4"/>`) and a lazy `(.*?)</c>` swallows the *next* cell's value.
That produced a wrong grid on the first pass here. Use a real XML parser.

The `.xlsx` export also preserves **formulas**, which the text export does not.
Those formulas are what settle this case.

---

## 2. Sheet2 — the fines grid, as it actually sits

Columns are Leads, rows are members. Blank = no fine.

| Member | Lukas Lead | Esben Lead | Oskar Lead | Emil Lead | Saaby Lead | Row total |
|---|---:|---:|---:|---:|---:|---:|
| Kasper  | 105 | 100 |     |     | 60  | **265** |
| Emil    | 50  |     | 75  |     | 110 `{=60+50}` | **235** |
| Holst   | 50  | 95  |     |     |     | **145** |
| Mads    | 200 |     |     |     | 185 | **385** |
| Tørring |     | 80  |     |     |     | **80** |
| Saaby   |     |     | 75  | 200 | 60  | **335** |
| Esben   |     |     | 155 | 70  | 60  | **285** |
| **Sum** | **405** | **275** | **305** | **270** | **475** | **1.730** |

Verified both ways:

```
columns: 405 + 275 + 305 + 270 + 475 = 1730
rows:    265 + 235 + 145 + 385 +  80 + 335 + 285 = 1730
```

**Sheet2 contains no arithmetic error.** It is internally consistent to the
krone. Only `B10` and `G3` are live `SUM()`s; the other totals are pasted values
— but they all happen to be correct.

Note `F4 = {=60+50} → 110`: Emil's Saaby-Lead cell is explicitly **two** fines,
not one. So the grid's cells are per-member-per-meeting *totals*, and at least
one is known to bundle multiple offences. This matters in §7.

---

## 3. Sheet1 — the monthly ledger, and the three formulas that settle it

### 3.1 The `Faktiske bøder` column

| Month | Cell | Content | Value |
|---|---|---|---:|
| Juni 25 | C2 | **`=100+95+80`** | 275 |
| Juli 25 | C3 | typed | 0 |
| August 25 | C4 | **`=105+50+50+200`** | 405 |
| September 25 | C5 | typed | 0 |
| Oktober 25 | C6 | typed | 305 |
| November 25 | C7 | typed | 270 |
| December 25 | C8 | typed | 0 |
| Januar 26 | C9 | typed | 475 |
| **Februar 26** | **C10** | **typed** | **50** |
| Total | C29 | `=SUM(Finanser[Faktiske bøder])` | **1.780** |

```
275 + 0 + 405 + 0 + 305 + 270 + 0 + 475 + 50 = 1780
                                        └── the 50 kr.
excluding Februar 26:                       = 1730  ← Sheet2's total
```

C29 is a **live table-wide `SUM()`**, not a typed number. So Sheet1 does not
"disagree with itself" — it sums its own column correctly. The 1.780 is produced
by the spreadsheet, not typed by a human.

### 3.2 The two formulas that prove the Lead ↔ month mapping

This is the strongest evidence in the whole exercise, and it is not statistical:

- **C2 = `100+95+80`.** The **Esben Lead** column of Sheet2, read top to bottom,
  is Kasper 100, Holst 95, Tørring 80. Identical figures, identical order.
- **C4 = `105+50+50+200`.** The **Lukas Lead** column, top to bottom, is
  Kasper 105, Emil 50, Holst 50, Mads 200. Identical figures, identical order.

Whoever built this sheet typed each Lead column into one month cell. That
establishes, as fact rather than inference, that **one Sheet1 fine-month = one
Sheet2 Lead column**, and pins two of the five directly.

The remaining three follow uniquely, because the five column sums and the five
nonzero month values are the same set of five **distinct** numbers:

| Sheet1 month | Value | Lead column | Basis |
|---|---:|---|---|
| Juni 25 | 275 | Esben Lead | **formula C2** |
| August 25 | 405 | Lukas Lead | **formula C4** |
| Oktober 25 | 305 | Oskar Lead | unique value match |
| November 25 | 270 | Emil Lead | unique value match |
| Januar 26 | 475 | Saaby Lead | unique value match |
| **Februar 26** | **50** | **— none —** | **the gap** |

There is no sixth Lead column. That is the entire discrepancy.

### 3.3 The formula that proves the 50 kr. was actually collected

The February 2026 `Indbetalinger` cell:

```
E10 = 700 + 1545 + 235  →  2480
```

Three transfers. Decompose them:

```
1545 + 235 = 1780     ← the fines, in full
       235            = Emil's row total in Sheet2, exactly
      1545            = everyone-except-Emil in Sheet2 (1495) + 50
       700            = that month's kontingent (100 short of 800 — see §6.2)
```

So February's 2.480 kr. is **700 kr. of kontingent plus 1.780 kr. of fines**,
the fines arriving as two transfers: Emil's own 235, and a 1.545 kr. lump from
everyone else.

Two things follow:

1. **1.780 is the collected amount, confirmed against money movement, not just
   a column sum.** This is independent of Sheet2 entirely.
2. **The extra 50 kr. sits inside the 1.545 lump, not inside Emil's 235.**
   Emil's transfer matches his Sheet2 row exactly. So whoever owes the 50 kr.,
   **it is not Emil.**

### 3.4 The annual report reproduces exactly

Taking February's kontingent as 700 (per E10) and every other month's
Indbetalinger as kontingent:

```
Juni 25 – Januar 26   800 × 8  = 6.400
Februar 26                       = 700
Marts 26                         = 800
April 26                         = 900
Maj 26                           = 900
Juni 26                          = 1.800
                        Kontingent 11.500   ← annual report: 11.500 ✓
                        Bøder       1.780   ← annual report:  1.780 ✓
                        Total      13.280   ← annual report: 13.280 ✓
```

And independently, `E29 = SUM(Finanser[Indbetalinger]) = 13.280`.

The annual report is not a second opinion that happens to differ — **it is a
correct reading of this sheet**, including the 50 kr. that Sheet2 omits. The
report is right and Sheet2 is the incomplete document.

---

## 4. Which figure is right — verdict

**1.780 kr. is right.** Three independent supports:

1. Sheet1's `Faktiske bøder` column contains six actual-fine months, and its
   total is a live `SUM()` over them.
2. The February payment formula `700+1545+235` shows 1.780 kr. of fines actually
   moved into the account.
3. The 11.500 / 1.780 / 13.280 split in the annual report reconstructs exactly
   from the sheet's own cells, with no rounding or slack.

**1.730 kr. is also right, for what it measures** — fines across the five
meetings Sheet2 breaks down. It was never the year's total. Reading it as one is
the actual mistake.

The club's known "50 kr. spreadsheet error" is therefore **not an arithmetic
error at all**. It is a *missing sixth column* in the per-member grid. No krone
is unaccounted for; one attribution is.

---

## 5. The bank statement (screenshot, 2026-07-27 17:58)

Recorded here so a future reader can tell bank-sourced figures from
sheet-sourced ones. Account "Erhvervsklub konto". **Saldo 14.880,00 kr.**,
kommende betalinger 0,00. Visible July entries, all credits of 200,00 kr.:

| Description | Date | Amount | Balance after |
|---|---|---:|---:|
| Kontingent Kasper | 2 jul 2026 | 200,00 | 14.880,00 |
| Emil kontingent | 2 jul 2026 | 200,00 | 14.680,00 |
| Mathias Saaby | 2 jul 2026 | 200,00 | 14.480,00 |
| Christian Have | 2 jul 2026 | 200,00 | 14.280,00 |
| Overførsel *(payer not named)* | 2 jul 2026 | 200,00 | 14.080,00 |
| Kontingent - Esben C. | 1 jul 2026 | 200,00 | 13.880,00 |

**The list is cut off below the last row.** Everything below it is dated 1 July
or earlier.

### 5.1 What the bank settles

- **Dues are 200 kr. per member per month.** Six separate 200,00 credits, one
  per named member. This closes the question in `docs/RULES.md` lines 69–73:
  "800 → 1.800 kr/md" is a **club-wide monthly total**, never a per-member rate.
  `DUES_SCHEDULE` in `src/data/rules.ts` (100 before 2026-06, 200 from 2026-06)
  is confirmed correct, and 1.800 = 9 members × 200.
- **Kontingent and bøder share one account.** Nothing in the bank separates
  them. The 11.500 / 1.780 split exists only in the sheet's formulas — which is
  precisely why §3.3 matters.
- Payer names appear in the transfer text, but inconsistently
  ("Kontingent Kasper", "Emil kontingent", "Mathias Saaby", "Overførsel").

### 5.2 What the bank does **not** settle

**It does not touch the 50 kr. question**, and cannot: the account shows only
combined credits. The 50 kr. is resolved by the sheet's formulas alone.

### 5.3 A second, independent 400 kr. question

Balance immediately before the 1 July payment = `13.880 − 200 = 13.680 kr.`
The sheet and the annual report both close at **13.280 kr.** Gap: **400 kr.**,
exactly two 200 kr. dues payments.

Critically, **the sheet was last modified 2026-06-09** — before the month it
reports on had finished. The annual report (created 2026-06-25) copied that
figure. So the club's declared closing balance is a **9 June snapshot presented
as a year-end figure**, and was never reconciled against the bank.

Two live explanations, and the screenshot cannot separate them because it is cut
off:

- **(a) Two more 1 July payments sit just below the cut.** Then the pre-July
  balance was exactly 13.280, and the sheet and annual report are precisely
  right. July would stand at 8 payments (1.600) of an expected 9 (1.800).
- **(b) Two 200 kr. payments arrived 10–30 June**, after the sheet was saved.
  Then June's true receipts were 2.200, the true 30 June balance was 13.680, and
  **the annual report understates the closing balance by 400 kr.**

**(a) is the more likely of the two**, because the visible July payments cluster
on the 1st–2nd of the month; by the same pattern June's nine would have landed
1–2 June and been captured well before the 9 June save. But this is a behavioural
argument, not evidence, and it is the club's money — so it stays open.

**This is a separate matter from the 50 kr.** The 50 kr. concerns fines in
February 2026 and is settled. The 400 kr. concerns dues in June/July 2026 and is
not. Nothing links them.

### 5.4 The unattributed transfer

The 2 jul 2026 entry reading only **"Overførsel"** names no payer. It is
recorded here as **unattributable**. It is not guessed at. Of the nine active
members, five are named in July so far; this transfer is a sixth payment whose
payer is unknown from the screenshot.

---

## 6. Attributing fines to meetings

### 6.1 `attendance_records.lead` alone is NOT sufficient

Every one of Sheet2's five Lead names leads **multiple** meetings:

| Lead | `attendance_records.id` with that lead | Candidates |
|---|---|---:|
| Lukas | 9, 22 | 2 |
| Esben | 7, 16, 21, 29 | 4 |
| Oskar | 6, 15, 23 | 3 |
| Emil | 2, 10, 24 | 3 |
| Saaby | 5, 14, 25 | 3 |

So a `lead`-only join is **ambiguous 2-to-4 ways per column**. It must not be
used on its own. `meeting_date` is NULL on all 29 rows, so it cannot help.

### 6.2 It becomes unique once `created_at` is used as a date proxy

`attendance_records.created_at` is when the row was inserted. Records 1–20 were
bulk-backfilled (all 2025-04-20 or earlier) and carry no date signal. From 21
onward the timestamps are spread out and track the meetings:

| id | # | Lead | `created_at` | Location |
|---|---|---|---|---|
| 21 | 21 | Esben | 2025-05-31 | Bjælkehuset |
| 22 | 22 | Lukas | 2025-08-30 | Tivolihallen |
| 23 | 23 | Oskar | 2025-10-10 | Café Lindevang |
| 24 | 24 | Emil | 2025-11-21 | Les St Jacques |
| 25 | 25 | Saaby | 2026-02-05 | Marv og Ben |
| 26 | 26 | Anders | 2026-02-21 | Le Petit Rouge |
| 27 | 27 | Rasmus | 2026-04-24 | Restaurant Tokyo |
| 28 | 27 | *(empty)* | 2026-04-24 | *(empty)* |
| 29 | 28 | Esben | 2026-06-26 | Propaganda |

Within the sheet's actual-fines window (Juni 25 – Februar 26) **each of the five
Lead names occurs exactly once**, and in the same order as the fine months. The
mapping resolves:

| Sheet1 month | Lead column | → `record_id` | Confidence |
|---|---|---:|---|
| Juni 25 | Esben Lead | **21** | formula C2 + ordering |
| August 25 | Lukas Lead | **22** | formula C4 + ordering |
| Oktober 25 | Oskar Lead | **23** | ordering + unique value |
| November 25 | Emil Lead | **24** | ordering + unique value |
| Januar 26 | Saaby Lead | **25** | ordering + unique value |
| Februar 26 | *(none)* | **26?** | **unconfirmed** — see §8 |

The two formula-anchored rows agree with the `created_at` ordering, which is a
real cross-validation: two independent methods, same answer.

**Caveat:** `created_at` is a database insert time, not a meeting date. The
alignment slips by up to a month in both directions (record 21 created 31 May,
fines booked June; record 25 created 5 Feb, fines booked January). It is reliable
for *ordering*, and must not be written into `meeting_date`.

The Februar 26 row has a natural candidate — **record 26, Anders Lead, created
2026-02-21**, the only meeting in that month with no Sheet2 column, and Anders is
the one Lead with no column. That fits perfectly, but nothing in the sheet says
so. It is a hypothesis, not a finding.

### 6.3 Member names do not fully map

Sheet2 mixes first names and surnames. The database uses first names only:

| Sheet2 | DB `member_name` | Basis |
|---|---|---|
| Kasper, Emil, Mads, Saaby, Esben | same | direct |
| **Holst** | **Rasmus** | **confirmed 2026-08-08** — the 2026 general assembly referat re-elects "Holst" as næstformand, and the club's own news names Rasmus Holst in that post. See `docs/generalforsamling-2026.md`. |
| **Tørring** | **unknown** | one of Anders / Lukas / Oskar / Have |

On Tørring: his only fine is 80 kr. at meeting 21, and 80 is reachable only as
`50 + 5×6` (late, 6 minutes) — an offence requiring **presence**. Record 21's
attendance lists Anders, Esben, Lukas, Rasmus present. Esben led; Rasmus is
Holst, fined separately. That leaves **Anders or Lukas**, and Lukas is called
"Lukas" elsewhere in this very sheet — so **Tørring is most likely Anders**.
But record 21 holds only 4 attendance rows and no absences at all, so the roster
is incomplete and the constraint is weak. **Not safe to import on.**

Full DB roster (10): Anders, Emil, Esben, Have, Kasper, Lukas, Mads, Oskar,
Rasmus, Saaby. Sheet2 names 7. Bank names Christian Have and Mathias Saaby.

---

## 7. Rule and minutes cannot be recovered — the real import blocker

`public.fines` requires, all `NOT NULL`:
`record_id`, `member_name`, `rule_id`, `minutes`, `amount_kr`.

Sheet2 stores **per-member-per-meeting totals only**. There is no record of
which offence produced them, and the regulation allows several fines per member
per meeting (one per offence). `F4 = {=60+50}` proves bundling happens.

Against `FINE_RULES` (200 udeblivelse / 100 sent-afbud / 50 + 5·min for-sent /
50 drikkevare / 50 skaal), most cells are ambiguous:

| Amount | Possible decompositions | Unique? |
|---|---|---|
| 60 | `for-sent` 2 min | **yes** |
| 70 | `for-sent` 4 min | **yes** |
| 75 | `for-sent` 5 min | **yes** |
| 80 | `for-sent` 6 min | **yes** |
| 95 | `for-sent` 9 min | **yes** |
| 50 | `drikkevare` **or** `skaal` **or** `for-sent` 0 min | no — 3 ways |
| 100 | `sent-afbud` **or** `drikkevare+skaal` **or** `for-sent` 10 min | no |
| 105 | `for-sent` 11 min **or** 50-rule + `for-sent` 1 min | no |
| 155 | `for-sent` 21 min **or** `drikkevare+skaal+for-sent` 1 min | no |
| 185 | `for-sent` 27 min **or** `sent-afbud` + 50-rule + `for-sent` 7 min | no |
| 200 | `udeblivelse` **or** `for-sent` 30 min **or** three-rule combos | no |

Attendance narrows some — Mads was **present** at record 22, so his 200 there
cannot be `udeblivelse`; Kasper has no attendance row for record 21 and his 100
there fits `sent-afbud`. But narrowing is not determining.

**Conclusion: `fines` cannot be faithfully populated from this sheet.** Not
because of the 50 kr., but because `rule_id` and `minutes` do not exist in the
source for roughly two thirds of the cells. Inventing them would put fabricated
offence records against named members' names — worse than importing nothing.

---

## 8. Proposed import — as data

### 8.1 `payments` — READY (with one flagged row)

`payments` has **no member column** (`id, month, amount_kr, bank_balance_kr,
note, confirmed_by, created_at`). The schema is inherently a **monthly
aggregate**, so per-transfer rows are not representable without a schema change.

That is also the right shape for reconciliation: `bank_balance_kr` per month is
directly comparable to the running balance printed on a statement like §5's, and
matches the sheet's `Faktisk beholdning` column one-to-one. Per-member transfers
would reconcile against nothing the club currently keeps.

| `month` | `amount_kr` | `bank_balance_kr` | `note` |
|---|---:|---:|---|
| 2025-06-01 | 800 | 800 | |
| 2025-07-01 | 800 | 1600 | |
| 2025-08-01 | 800 | 2400 | |
| 2025-09-01 | 800 | 3200 | |
| 2025-10-01 | 800 | 4000 | |
| 2025-11-01 | 800 | 4800 | |
| 2025-12-01 | 800 | 5600 | |
| 2026-01-01 | 800 | 6400 | |
| 2026-02-01 | 2480 | 8880 | 700 kontingent + 1545 + 235 bøder (sheet formula E10) |
| 2026-03-01 | 800 | 9680 | |
| 2026-04-01 | 900 | 10580 | |
| 2026-05-01 | 900 | 11480 | |
| 2026-06-01 | 1800 | 13280 | **PROVISIONAL** — 2026-06-09 sheet snapshot; bank shows 13.680 before 1 Jul (§5.3) |

Total `amount_kr` = **13.280**, matching `E29` and the annual report.

Rows 1–12 (through Maj 26, cumulative 11.480) are unambiguous and can be
imported as final. The June row is correct as far as the sheet knows but is a
9 June snapshot; it may need to become 2200 / 13680. Recommend importing it
**with the note**, rather than withholding it — omitting it would leave
`actualBalance` wrong by 1.800 rather than possibly wrong by 400.

### 8.2 `fines` — BLOCKED, do not import

For the record, this is the complete data the sheet supports — 17 cells,
1.730 kr. `rule_id` and `minutes` are marked `??` because they are **not
present in the source** (§7):

| `record_id` | Meeting | `member_name` | `amount_kr` | `rule_id` | `minutes` |
|---:|---|---|---:|---|---|
| 22 | #22 Lukas / Tivolihallen | Kasper | 105 | ?? | ?? |
| 22 | | Emil | 50 | ?? | ?? |
| 22 | | Rasmus *(Holst)* | 50 | ?? | ?? |
| 22 | | Mads | 200 | ?? (not `udeblivelse` — present) | ?? |
| 21 | #21 Esben / Bjælkehuset | Kasper | 100 | ?? (fits `sent-afbud`) | ?? |
| 21 | | Rasmus *(Holst)* | 95 | `for-sent` | 9 |
| 21 | | **?? *(Tørring)*** | 80 | `for-sent` | 6 |
| 23 | #23 Oskar / Café Lindevang | Emil | 75 | `for-sent` | 5 |
| 23 | | Saaby | 75 | `for-sent` | 5 |
| 23 | | Esben | 155 | ?? | ?? |
| 24 | #24 Emil / Les St Jacques | Saaby | 200 | ?? | ?? |
| 24 | | Esben | 70 | `for-sent` | 4 |
| 25 | #25 Saaby / Marv og Ben | Kasper | 60 | `for-sent` | 2 |
| 25 | | Emil | 60 | `for-sent` | 2 |
| 25 | | Emil | 50 | ?? | ?? |
| 25 | | Mads | 185 | ?? | ?? |
| 25 | | Saaby | 60 | `for-sent` | 2 |
| 25 | | Esben | 60 | `for-sent` | 2 |
| **26?** | **#26 Anders / Le Petit Rouge** | **??** | **50** | ?? | ?? |

(Emil's Saaby-Lead 110 is split into 60 + 50 per formula `F4`. Total of the 18
listed known-amount rows = 1.730; the final row is the unattributed 50.)

Six rows have a determinable rule. Twelve do not. Two have no usable
`member_name`. One has no confirmed `record_id` **and** no `member_name`.

**Recommendation: import nothing into `fines` today.** A partial import would
seed the members' page with invented offences. If the club wants the totals
visible before the detail exists, that is a product decision (an
`ukendt`/unspecified rule, or a per-member opening-balance concept) and needs
Lukas's agreement — it is not a data-cleaning judgement to make quietly.

### 8.3 Not to be imported

- **`Forventede bøder`** (Marts–Juni 26: 146, 132, 118, 107; total 503) are
  **projections**, not charges. The declining series is a forecast. They must not
  enter `fines`.
- **Months Juli 26 – August 27** in Sheet1 are projection rows only; their
  `Faktisk beholdning` of 13.280 is a carried-forward constant, not data.

---

## 9. Everything still uncertain, and the question Lukas must answer

| # | Uncertainty | Impact | **Question for Lukas** |
|---|---|---|---|
| 1 | **Who owes the 50 kr.** Known: not Emil (§3.3); already paid. | Per-member fine history only. No balance effect. | Which member, and at which meeting? Most likely a fine from the February 2026 meeting at Le Petit Rouge that never got its own column in the grid. |
| 2 | **Was the Februar 26 fine from meeting #26 (Anders Lead)?** | Sets `record_id` for that fine. | Was there a fine at the Le Petit Rouge dinner in February? |
| 3 | **The 400 kr.** Bank shows 13.680 before 1 July; sheet says 13.280. | Annual report's closing balance may understate by 400. | **Scroll the statement two rows further back. If the next entries are dated 1 July, the report is exactly right. If they are dated in June, the closing balance should be 13.680.** |
| 4 | **Which offences produced each fine amount** (12 of 18 cells). | Blocks the entire `fines` import. | Do the Leads still have their notes from those five dinners — or is the amount all that survives? |
| 5 | **"Tørring" is which member?** Best guess Anders; evidence weak. | 80 kr. unattributable. | Who is Tørring? |
| 6 | **"Holst" = Rasmus?** From the annual report's "Rasmus Holst". | 145 kr. | Confirm. |
| 7 | **February 2026 kontingent was 700, not 800** — one member short 100 kr. | Possibly 100 kr. of dues never collected. | Did someone miss February, and was it ever paid? |
| 8 | **April and Maj 26 received 900** against 800 charged. | Suggests a 9th member joining ~April, or February arrears repaid. | When did the 9th member join and start paying? |
| 9 | **The unnamed "Overførsel"** of 2 jul 2026. | One July payment unattributed. | Whose transfer was that? |
| 10 | **Are fines still being recorded?** Actual fines stop at Februar 26; meetings #27 (April) and #28 (June) have none. | 4+ months of fines may be uncollected. | Were there really no fines since February, or did recording just stop? |

---

## 10. Repo issues found (read-only — **not** changed)

**`src/data/ledger.ts` lines 8–10 state the wrong explanation** and should be
corrected by whoever owns that file:

> `Storing a total is how the old sheet came to disagree with itself by 50 kr —`
> `the monthly column said 1,780 while the grid beneath it summed to 1,730.`

The sheet does **not** disagree with itself. `C29` is a live
`SUM(Finanser[Faktiske bøder])` over its own column and is correct at 1.780.
The 1.730 comes from a *different sheet* covering *five of six* meetings. The
real failure mode is a **missing dimension in the breakdown**, not a stored
total — and a derived-totals design does not prevent it. If the sixth Lead
column is never entered, a derived total is short by exactly the same 50 kr.
That is worth saying plainly, because the current comment claims the class of
bug is now impossible when it is not.

Same story appears in `src/pages/Oekonomi.tsx:21`, `src/data/ledger.test.ts:92`,
and `tasks/T050-finance-automation.md` lines 145 and 173.

`tasks/T050-finance-automation.md` lines 36–40 **already located** the 50 kr. at
Februar 26 with no matching column — that part was right. What is new here is
that the February payment formula proves the 50 kr. was **collected**, so it is
an attribution gap rather than an error, and the annual report is vindicated.

**`docs/RULES.md` lines 69–73** is confirmed correct by the bank (§5.1) and can
now cite the 2026-07-27 statement rather than reasoning.

**Data hygiene:** `attendance_records` **id 28** is a junk row — duplicate
`meeting_number` 27, empty `lead`, empty `main_location`, zero attendances,
created within 0.13 s of id 27. It is a valid FK target and should be cleaned up
before `fines.record_id` starts pointing at meetings.

**Deck labelling:** slide 8 of `1gOZ…` reads "BALANCE PR. 31. MAJ 2026 —
13.280". The sheet puts 11.480 at Maj 26 and 13.280 at Juni 26. The figure is
the **June** one. The other copy (`1Fag…`) labels it "juni 2026" correctly.

---

## 11. What was imported — T068, 2026-07-29

Executed against production `urlabzyihqrsdeasvrfe`. **Insert-only**: no `UPDATE`
and no `DELETE` was issued against any table, and `attendance_records`,
`attendances`, `news`, `events`, `profiles` and `user_member_mapping` were
counted before and after and are unchanged.

The statements are committed as
`supabase/migrations/20260729120000_finance_history_import.sql`, so the import
is reviewable in a diff. Both inserts end in `on conflict … do nothing` against
the tables' own unique keys — `payments (month)` and
`fines (record_id, member_name, rule_id)` — so re-running is a no-op. That was
verified by re-running a sample of both after the fact: 0 rows inserted, counts
and sums unchanged. `do nothing` rather than `do update` is deliberate: once the
treasurer corrects a row in the app, a re-run must not silently reassert the
spreadsheet over him.

To reverse it, exactly and only:

```sql
delete from public.fines where rule_id = 'historisk';
delete from public.payments where month between '2025-06-01' and '2026-06-01';
```

### 11.1 What the source re-verification found

The sheet was re-read from the `.xlsx` export rather than trusting §2–§3.
Everything material re-verified:

- **`C2 = 100+95+80` and `C4 = 105+50+50+200` are real**, present as formulas,
  and are the Esben and Lukas Lead columns typed in top-to-bottom order. §3.2's
  claim stands, and with it the Lead-column-to-meeting mapping. This was the one
  claim the import was not allowed to take on trust, because a wrong mapping puts
  a fine on the wrong evening.
- The Sheet2 grid is unchanged from §2, and `E29`/`C29` are still live `SUM()`s
  at 13.280 and 1.780.
- `Faktisk beholdning` is the **exact** running total of `Indbetalinger` across
  all thirteen months — checked in the sheet and again in the database after
  writing.

One methodological note for whoever repeats this: the `.xlsx` arrives as
base64 through the Drive tool, and transcribing ~14 kB of it by hand corrupts
it. Check `zipfile.testzip()` before believing a single cell. Here exactly one
entry failed CRC, the damage was localised to a projection row (`G27`), and the
import-relevant cells were then cross-validated against the CRC-intact
`sheet2.xml` and against the sheet's own live sums before being used.

### 11.2 `payments` — 13 rows, 13.280 kr.

`amount_kr` from `Indbetalinger`, `bank_balance_kr` from `Faktisk beholdning`.
`Kontigenter` (charged, not received) and `Forventede bøder` (a forecast) were
not imported; §8.3 still applies.

Read back from the database after writing:

| check | value |
|---|---|
| rows | 13 |
| `sum(amount_kr)` | **13.280** — matches `E29` and the annual report |
| final `bank_balance_kr` | 13.280 |
| `bank_balance_kr` = running total of `amount_kr`, all 13 months | **yes** |

The Februar 26 and Juni 26 rows carry their caveats in `note`, per §8.1: the
February kontingent of 700 is 100 short of the 800 charged, and the June balance
is the 2026-06-09 snapshot that §5.3's 400 kr. question hangs on.

### 11.3 `fines` — 17 rows, 1.730 kr.

All 17 carry **`rule_id = 'historisk'`** and **`minutes = 0`**. §7 is right that
the offence cannot be recovered, but its conclusion — import nothing — was
overtaken: the money is knowable to the krone even where the offence is not, and
recording the amount honestly labelled beats recording nothing. `historisk` is
defined in `src/data/rules.ts` and deliberately kept **out of `FINE_RULES`**, so
it can never be offered in the capture UI as something to charge a member under.

Read back, per meeting, against Sheet2's own column sums:

| `record_id` | Meeting | Rows | DB total | Sheet column | |
|---:|---|---|---:|---:|---|
| 21 | #21 Esben / Bjælkehuset | Anders 80, Kasper 100, Rasmus 95 | 275 | 275 | ✓ |
| 22 | #22 Lukas / Tivolihallen | Emil 50, Kasper 105, Mads 200, Rasmus 50 | 405 | 405 | ✓ |
| 23 | #23 Oskar / Café Lindevang | Emil 75, Esben 155, Saaby 75 | 305 | 305 | ✓ |
| 24 | #24 Emil / Les St Jacques | Esben 70, Saaby 200 | 270 | 270 | ✓ |
| 25 | #25 Saaby / Marv og Ben | Emil 110, Esben 60, Kasper 60, Mads 185, Saaby 60 | 475 | 475 | ✓ |
| | | **17 rows** | **1.730** | **1.730** | ✓ |

And against Sheet2's row totals — the second axis, so the grid reconciles both
ways exactly as it does in the sheet:

| Member | DB | Sheet | Member | DB | Sheet |
|---|---:|---:|---|---:|---:|
| Kasper | 265 | 265 | Saaby | 335 | 335 |
| Emil | 235 | 235 | Esben | 285 | 285 |
| Rasmus *(Holst)* | 145 | 145 | Anders *(Tørring)* | 80 | 80 |
| Mads | 385 | 385 | | | |

`Holst = Rasmus` and `Tørring = Anders` were **answered by Lukas on 2026-07-29**,
closing §9's questions 5 and 6. §6.3's warning that the Tørring evidence was too
weak to import on was correct at the time; it is no longer the basis.

**Emil's 110 kr. at record 25 is one row, not two.** The sheet's cell is
`{=60+50}` — two bundled offences (§2). The table's unique key is
`(record_id, member_name, rule_id)`, which is the regulation's
one-fine-per-offence-per-meeting rule, so two rows would need two *different*
rule ids — and with both offences unknown there is no honest pair. Inventing two
to satisfy a constraint would fabricate precisely what this import refuses to
guess. The krone total is identical either way.

### 11.4 What was deliberately NOT imported

**The Februar 26 fine of 50 kr.** It is real and it was collected — §3.3's
`E10 = 700+1545+235` proves the money moved, and it is inside the 1.545 lump, so
it is not Emil's. But Sheet2 never got a sixth column, so the fine has **no
member and no meeting**. Record 26 (Anders Lead, Le Petit Rouge, created
2026-02-21) fits perfectly and remains a hypothesis, not a finding. A fine on
the wrong evening against the wrong member is worse than a fine not yet entered,
so it stays out.

**This is the entire gap: imported fines total 1.730, the year's fines were
1.780, and the difference is this one unattributed 50 kr.** It is an attribution
gap, not a missing krone — the club has the money.

**Every fine's offence.** Recorded as `historisk` rather than guessed, per §7.

**`Forventede bøder` and the Juli 26 – August 27 projection rows**, per §8.3.

### 11.5 How this renders

`/oekonomi` never selects `rule_id`, so `historisk` cannot blank or break
anything there; `src/data/rules.ts` now also exports `describeRule()`, which
names an unknown id instead of rendering an empty cell beside an amount. Tests
cover both, plus the imported books end to end.

All 28 meetings are still undated, so **all 1.730 kr. counts towards what the
club is owed but sits outside the month-by-month ledger**, and the page states
the amount it is leaving out rather than dumping it into an arbitrary month.
That is designed behaviour (§6.2's caveat: `created_at` orders meetings but must
never be written into `meeting_date`), and it resolves itself as Lukas supplies
the real dates on `/anciennitet`.

### 11.6 Still open after this

Unchanged and still needing Lukas: **3** (the 400 kr. — scroll the bank statement
two rows further back), **4** (do the Leads still have their notes, which is the
only thing that could ever replace `historisk` with real offences), and **7**,
**9–10**. Questions **5 and 6 are now answered** and were used.

**Superseded on 2026-07-29 by T071 — see §14.** Questions **1–2** (whose 50 kr.,
and which dinner) are answered: it was Lukas's own, and it was the Le Petit Rouge
dinner, record 26, on 2026-02-21. Question **8** (when did the ninth member join)
is answered: June 2026. Both came from Lukas the same day.

§10's repo issues were partly overtaken by events: `src/data/ledger.ts` and
`src/pages/Oekonomi.tsx` have since been corrected to describe the 50 kr.
accurately, and the junk `attendance_records` row id 28 has been deleted — the
table now holds 28 rows with ids 1–27 and 29, which is why the fines could be
hung off records 21–25 without ambiguity.

---

## 12. What the sheet's own budgeting actually was — T070, 2026-07-29

Investigated because Lukas asked for the club's fine budgeting back (2026-07-29,
his words in `docs/RULES.md`), and because a projection built on a
misremembered method is worse than none.

Read as `.xlsx` again, per §1 — and the base64 hazard §11.1 warns about bit a
second time. The transcription dropped ~33 bytes inside `xl/worksheets/sheet1.xml`
alone; every other zip member inflated to a clean deflate EOF. **Feeding the
stream to `zlib` a byte at a time recovers everything before the damage** —
9.994 of 10.637 bytes here, which was all of `Faktiske bøder`, `Forventede
bøder`, `Indbetalinger` and `Forventet beholdning`. The value grid was
cross-checked independently against a `text/csv` export of the same sheet, which
preserves column alignment where the plain-text rendering does not. Both agree.

### 12.1 The `Forventede bøder` column has no formula

| Cell | Month | Content |
|---|---|---|
| D11 | Marts 26 | typed `146` |
| D12 | April 26 | typed `132` |
| D13 | Maj 26 | typed `118` |
| D14 | Juni 26 | typed `107` |
| D28 | Total | `SUM(Finanser[Forventede bøder])` → 503 |

None of D11–D14 carries an `<f>` element, and `xl/tables/table1.xml` declares
`Forventede bøder` with `totalsRowFunction="custom"` and **no
`calculatedColumnFormula`**. The four numbers were typed.

They decline by roughly 10 % a month — a constant ratio in the band 0,899–0,902
reproduces all four under rounding — but nothing in the workbook says so, and no
combination of the sheet's own history reproduces them: a mean over the nine
fine-months is 197,78, over twelve months 148,33, and neither rounds to 146.
**The intent is not recoverable, and it is not worth guessing.**

### 12.2 The column that *does* have a formula

```
G2 = B2+C2+D2            → 1.075
G3 = G2+C3+B3+D3         → 1.875
```

`Forventet beholdning` is a running total of **Kontigenter + Faktiske bøder +
Forventede bøder**, kept strictly apart from `Faktisk beholdning`, which is the
running total of `Indbetalinger` alone. That separation — a budgeted balance
beside a real one, never mixed — is the club's own design and is what T070
rebuilt.

### 12.3 The forward projection budgets no fines at all

`Forventede bøder` is empty for every month from Juli 26 to August 27, and
`Forventet beholdning` in those rows advances by exactly the kontingent:
13.683 → 15.483 → 17.283 … → 38.883, i.e. +1.800 a month. So the column was
never a forecast running ahead of the club. **It covered the four months between
the last recorded fine (Februar 26) and the day the sheet was last saved
(2026-06-09)** — an accrual for evenings that had happened and never been
written down, not a projection of evenings to come.

That matters for what "continue doing this" means: the club's *structure* is
worth keeping and its *arithmetic* has to be supplied. See `src/data/projection.ts`.

---

## 13. Why the club reads as 680 kr. ahead — T070, 2026-07-29

Lukas's hypothesis was that fines explain it. **They do not, and they push the
other way.** Measured against production `urlabzyihqrsdeasvrfe` (SELECT only).

| | kr. |
|---|---:|
| What `/oekonomi` expects (9 payers × the §4 rate, 13 months) | 12.600 |
| Fines inside that expectation | **0** |
| Received (`sum(payments.amount_kr)`) | 13.280 |
| **What the page reports** | **680 ahead** |

Against what the club actually charged, from the sheet's own columns:

| | kr. |
|---|---:|
| `Kontigenter` charged, Juni 25 – Juni 26 (800 × 12 + 1.800) | 11.400 |
| `Faktiske bøder` | 1.780 |
| Truly owed | 13.180 |
| Received | 13.280 |
| **Truly ahead** | **100** |

The 580 kr. between the two figures is two bookkeeping gaps pulling in opposite
directions, and they very nearly cancel:

| | kr. effect on the reported gap |
|---|---:|
| Dues charged to **9** payers where the club charged **8**, 12 months × 100 kr. | +1.200 |
| The 1.730 kr. of imported fines, kept out of every month because all 28 meetings are undated | −1.730 |
| The Februar 26 fine of 50 kr., never imported (§11.4) | −50 |
| **Net** | **−580** |

Two consequences worth stating plainly:

1. **If the fines could be placed in months, the club would read as 1.050 kr.
   *behind*, not ahead** (14.330 expected against 13.280 received). Fines are
   the single largest thing missing from the expected line, and putting them
   back moves the club from ahead to behind.
2. **The real surplus is about 100 kr.**, and the sheet says where it came from:
   Februar 26 collected 700 against 800 charged (−100), while April and Maj 26
   each collected 900 against 800 (+100 each).

The **ninth payer is the cause of the +1.200**. §9 Q8 already noticed the club
receiving 900 from April 26 and asked when the ninth member joined; `/oekonomi`
charges today's nine members across the whole history because the club has never
recorded a joining date, and the page says as much in `Hvem betaler kontingent`.
Answering Q8 is what fixes it — a per-month paying count, not more arithmetic.

**Still open and untouched by this:** §5.3's 400 kr. The Juni 26 row is the
2026-06-09 snapshot. If two more dues payments landed in June rather than on
1 July, received is 13.680 and the page would report 1.080 kr. ahead instead of
680. Neither reading changes the decomposition above.

---

## 14. The meetings have dates — T071, 2026-07-29

All 28 meetings were undated, which is why §13 had to book 1.780 kr. of fines as
*outside* every month. **17 of the 28 now carry a date. 11 do not, on purpose.**

Source: Lukas's Outlook calendar. The club's invitations and his own all-day
blocks for it are there, under subjects that vary a great deal —
`Erhvervsklubben`, `Erhvervsklub`, with and without `#N`, with and without a
venue, and twice with no number at all. The search had to be run per date window
and per organiser; a single wide query silently truncates and misses events (the
2024-10-12 invitation does not come back from a 2023–2026 search but does from a
2024-only one).

### 14.1 The trap: `#N` in a subject is not `meeting_number`

**The club's own numbering ran one ahead of the database's through the middle of
the history, then closed the gap again.** This is not a suspicion, it is visible
in two invitations whose bodies name the venues:

| Calendar subject | Date | Body names | Database row |
|---|---|---|---|
| `Erhvervsklub #18` | 2024-10-12 | Stenosgade 3, **Aamanns 1921**, **St. Pauli 54**, **ÅBEN i Kødbyen** | record **17** — lead Kasper, main `Aamanns`, post `St. Pauli + ÅBEN` |
| `Erhvervsklub #13 - Ekskursion til Odense` | 2024-01-20 | **RESTAURANT HOS**, Kongensgade 65, Odense | record **12** — lead Mads, main `Hos`, pre `DSB`, post `Sir Club` |

Both are exact venue-for-venue matches to a record numbered one lower. By
2025-11-21 the two numberings agree again (`Erhvervsklub #24` is record 24). So
**every date below was matched on lead + venue + ordering**, and the number in
the subject was used only as a tiebreak once lead and venue already agreed.
Anyone repeating this work who joins on `#N` will silently shift a third of the
history by one meeting.

### 14.2 The 17 that were written

| # | Date | What corroborated it |
|---:|---|---|
| 5 | 2022-10-29 | Subject `#5 - Restaurant Kronborg`; location Brolæggerstræde 12 **is** Restaurant Kronborg; organiser Saaby = lead |
| 6 | 2023-01-21 | Organiser Oskar = lead; starts at the private Ægirsgade 29, and the record says `Privaten inden med papvin`; the only club event between the confirmed 5 and 7 |
| 7 | 2023-03-11 | Subject `#7 - Restaurant Møntergade`; location Møntergade 19; organiser Esben = lead |
| 9 | 2023-08-05 | Subject `#9`; body: bubbles at his own Asminderødgade 3 (`Privaten`), then **Hansens Familiehave**; organiser Lukas = lead |
| 10 | 2023-09-09 | Subject `#10`; body: his own Blegdamsvej 74C (`Privaten`), then **Restaurant Palægade**; organiser Emil = lead |
| 11 | 2023-11-11 | Organiser Rasmus = lead; venue still `TBD` in the invitation, so no venue match — but the only club event between the confirmed 10 and 12, and an evening at 2.000 kr. a head fits Punk Royal |
| 12 | 2024-01-20 | **RESTAURANT HOS, Odense** = main `Hos`; organiser Mads = lead; `DSB` is the train there and `Sir Club` is in Odense. Subject says 13 |
| 13 | 2024-03-09 | Location **Seaside Toldboden** = pre `Seaside`; organiser Anders = lead. Subject carries no number at all (`#X`) |
| 17 | 2024-10-12 | **Aamanns 1921 / St. Pauli 54 / ÅBEN** and Stenosgade 3 = `Privaten`; organiser Kasper = lead. Subject says 18 |
| 21 | 2025-05-31 | All-day club block that date; record created the same day; lead Esben = the Esben Lead column, §3.2 |
| 22 | 2025-08-30 | Club block that date **and** Saaby's `Placeholder \| Erhvervsklub` invitation to the club for it; record created the same day; lead Lukas = the Lukas Lead column, §3.2 |
| 23 | 2025-10-11 | Subject `#23`; preceded by Saaby's `Erhvervsklub \| Check-in` call the afternoon before, which is when the record was created; lead Oskar = the Oskar Lead column, §3.2 |
| 24 | 2025-11-21 | Subject `#24 \| Fredagsbar`; organiser Emil = lead; his own Nordre Frihavnsgade 19 = `Privaten`; a Friday, and the invitation calls the Friday format new; lead Emil = the Emil Lead column, §3.2 |
| 25 | 2026-01-24 | Subject `#25`; lead Saaby = the Saaby Lead column, which §3.2 pins to **Januar 26** — decisive, because the record was not created until 2026-02-05 and `created_at` alone would have left February open |
| 26 | 2026-02-21 | Subject `#26`; record created the same day; lead Anders |
| 27 | 2026-04-24 | Club block 16.00–23.30 local that date; record created that afternoon; lead Rasmus |
| 28 | 2026-06-26 | Subject `#28 - Generalforsamling`; body: meet at Esben's Sylviavej 26 (`Privaten`), then dinner at **Propaganda**; organiser Esben = lead; record created the same day |

**The spreadsheet is a second, independent source for records 21–25, and it
agrees.** §3.2 pins each of Sheet2's five Lead columns to a month of Sheet1 by
two verbatim formulas. Those months are Juni 25, August 25, Oktober 25,
November 25, Januar 26, under leads Esben, Lukas, Oskar, Emil, Saaby. The
calendar — which has never seen that spreadsheet — dates records 21–25 to
meetings led by Esben, Lukas, Oskar, Emil and Saaby, in that order, in May,
August, October and November 2025 and January 2026. Four land in the sheet's own
month exactly. The fifth is a dinner on **31 May**, whose 275 kr. of fines the
ledger books in its first month, June. Two sources built from nothing in common
agreeing on five leads and five months is what makes these five safe rather than
merely plausible.

### 14.3 The 11 that were refused, and why

A missing date is visible in the app. A wrong one is not, and it puts a fine in
the wrong month and quarter — the exact error this whole effort has been
avoiding. So:

| # | Why not |
|---:|---|
| 1, 2, 3, 4 | **No calendar evidence at all.** Nothing club-shaped in Lukas's calendar before 2022-10-29. The club pre-dates the invitations he still holds |
| 8 | One candidate (an all-day block, 2023-06-10) between the confirmed 7 and 9 — but it is titled `Erhvervsklub (Lukas)` while record 8's lead is **Have**. A conflicting signal is not a corroborating one |
| 14, 15, 16 | **Three records, one candidate.** Between the confirmed 13 (2024-03-09) and 17 (2024-10-12) the database has three meetings and the calendar has exactly one event, 2024-06-15. Two of the three are simply not there, and nothing says which |
| 18 | Identified beyond doubt — `London Erhvervsklub`, and record 18's venues are The Grafton, King Williams the Fourth and `Pubs i London` — but the block is **all-day across 2025-01-18 and 19**, and nothing decides which. The month is certain (January 2025); the day is not |
| 19, 20 | Two candidates in the right order (2025-03-08, 2025-04-26), but both are bare all-day blocks: no organiser but Lukas, no location, no body. They match only by position in a run assumed complete — and the 2024 gap above **proves this calendar is not complete**. Position alone is not corroboration |

### 14.4 The Februar 26 fine went in

Lukas answered §9 Q1 on 2026-07-29: **the 50 kr. was his own**, a voluntary fine
he transferred himself, as treasurer, because a year in which the treasurer
incurred no fine at all looked implausible. That is also why he is the one member
with no row in Sheet2's grid.

Q2 — which dinner — the dating answers. Exactly one meeting falls in February
2026: record 26, 2026-02-21, lead Anders, Le Petit Rouge. Record 25 is not a
second candidate, because §3.2 puts its 475 kr. in **Januar 26**.

Imported in the same shape as the other seventeen, `rule_id = 'historisk'`,
because the offence is no more known here than for any of them.

```
fines: 17 rows / 1.730 kr.  ->  18 rows / 1.780 kr.   ✓ annual report
```

Fines now sit in the months the sheet says they do:

| Month | Meeting | Lead | kr. | Sheet1 `Faktiske bøder` |
|---|---:|---|---:|---|
| 2025-05 | 21 | Esben | 275 | Juni 25 (dinner 31 May, booked the month after) |
| 2025-08 | 22 | Lukas | 405 | August 25 ✓ |
| 2025-10 | 23 | Oskar | 305 | Oktober 25 ✓ |
| 2025-11 | 24 | Emil | 270 | November 25 ✓ |
| 2026-01 | 25 | Saaby | 475 | Januar 26 ✓ |
| 2026-02 | 26 | Anders | 50 | Februar 26 ✓ |

### 14.5 The ninth member, and the receivable the app cannot express

Lukas, 2026-07-29, answering §9 Q8: **the club became nine members in June 2026.**
Months before 2026-06 had **eight** paying members.

And a second fact that is not the same thing: **the ninth must still buy in
retroactively.** He is treated as though he had paid kontingent all along, but he
has not actually paid. That is a **receivable** — money owed to the club and not
in the bank — and **nothing in the schema can hold it.** `payments` records money
that moved, by month, with no member on it, and must keep meaning exactly that.
`members` carries `name`, `status`, `note` and a `created_at` that is when the row
was written, not when the man joined.

**Not fixed here.** Adding a joining date is a schema change and needs Lukas
first. What it would take, in full: a nullable `joined_on date` on `members`
(additive, so RLS and the CI seed are untouched); `buildLedger` counting payers
per month from it instead of being handed one roster length; the buy-in modelled
as its own receivable rather than smuggled into `payments`; and the ledger tests
extended to a roster that changes size mid-history. Until that exists, `/oekonomi`
names who it charges in `Hvem betaler kontingent`, which is the honest version of
being wrong.

### 14.6 What this does to §13

§13's decomposition was built on all 28 meetings being undated and the 50 kr.
never imported. Both have changed, so the two figures move:

| §13 line | Then | Now |
|---|---:|---:|
| Fines kept out of every month because the meeting is undated | −1.730 | **−545** (the 11 still-undated meetings carry no fines at all; all 1.780 kr. now sits on dated meetings) |
| The Februar 26 fine, never imported | −50 | **0** — imported |
| Dues charged to 9 payers where the club charged 8 | +1.200 | unchanged until `members` can carry a joining date |

The 1.780 kr. of fines is now inside the month-by-month ledger in full, which is
what §13 predicted would move the club **from ahead to behind**. The remaining
distortion is the payer count, and that is §14.5, not the meeting dates.

---

## 15. The offences behind the fines — T075, 2026-07-30

§9 Q4 asked the only question that could ever replace `historisk` with a real
rule: *do the Leads still have their notes from those five dinners, or is the
amount all that survives?* **They do**, on Lukas's phone, and they run past the
spreadsheet entirely. Two sources, and it matters which is which:

- **The notes**, one block per Lead in meeting order, plus a screenshot of the
  note taken for the general assembly.
- **Lukas himself, 2026-07-30**, answering for every fine the notes left
  unexplained: *"De bøder som du har spærret for var alle pga. for sent
  fremmøde. Jeg kan godt huske det. Så det må du gerne notere."*

### 15.1 Lead first, before anything else

**The club's fine total is no longer 1.780 kr. It is 2.510 kr., and the
1.780 kr. was never wrong.** The two measure different things, exactly as
1.730 and 1.780 did in §0:

- **1.780 kr.** is what the club *collected*, and what the annual report
  reports. It is still right, still reconciles to `E10 = 700+1545+235`, and
  nothing in this section touches a single krone of it.
- **2.510 kr.** is what the club *incurred*. The difference is **730 kr. of
  fines that were noted by a Lead and never entered the sheet** — real money the
  club is owed and has never asked for.

```
1.780  collected, per the annual report   (unchanged)
+ 730  noted by a Lead, never billed
-----
2.510  incurred
```

A line in the notes reading **"Bøder indkrævet"** — *fines collected* — sits
after the fourth Lead block. Everything below it is an evening whose fines were
written down and went no further. That is also the answer to **§9 Q10**, which
asked whether fines simply stopped being recorded after Februar 26: **they did
not stop being recorded, they stopped reaching the treasurer's sheet.**

Two of the three unbilled evenings pre-date the sheet's last save (2026-06-09)
and should have been in it. The general assembly on 2026-06-26 could not have
been — the sheet was already seventeen days closed.

**This is a decision for Lukas, not a bug to fix:** whether to bill 730 kr. now,
and whether the annual report gets a note. The database records what happened;
it does not collect.

### 15.2 The standard of evidence, and why it changed mid-task

The task began under one rule and finished under a stronger one. Both are worth
stating, because the rows carry different provenance and a future reader will
want to know which.

**Rule 1 — a reason only where the note states it in words.** Never derived
from the amount. 80 kr is arithmetically *only* `for-sent` at six minutes, and
95 kr only nine — but "Holst: 95kr" says nothing about why, and a decomposition
that happens to be unique is still a guess about an evening nobody wrote down.
Under this rule, **three** of the eighteen imported fines gained an offence and
fifteen kept `historisk`.

**Rule 2 — the treasurer answered.** Lukas then said, of the fifteen: all late
arrivals. That is not an inference from an amount; it is the member holding the
club's records stating what happened, the same standing that closed
`Holst = Rasmus` and `Tørring = Anders` in §11.3. So it is authorised where a
decomposition would not have been.

**And the arithmetic became a test of his memory rather than a conversion.**
`for-sent` is 50 kr + 5 kr/minute, so a late arrival's amount *must* be
`50 + 5n` for a whole n. Every one of the fourteen divides cleanly:

| kr. | 60 | 70 | 75 | 80 | 95 | 100 | 110 | 155 | 185 | 200 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| min | 2 | 4 | 5 | 6 | 9 | 10 | 12 | 21 | 27 | 30 |

**Fourteen of fourteen.** Nothing was left over, nothing needed rounding, and
no amount moved. Had one failed the division it would have kept `historisk` and
been reported, because a failure would mean the *classification* was wrong for
that row and never that the amount was.

That pairing is the point: *the treasurer remembers late arrivals* and *every
amount is independently a whole number of minutes at the club's own rate* are
much stronger together than either alone. Recollection four years deep would be
thin on its own; so would arithmetic that only ever had one candidate rule.

The same discipline applies in the other direction at 50 kr, where the formula
proves nothing — 50 kr is late arrival at zero minutes *and* exactly what
`skaal` and `drikkevare` cost. **Everything at 50 kr followed the note, never
the formula.**

### 15.3 Every fine, old rule and new

`historisk → for-sent (n)` reads: was unknown, is now late arrival, n minutes.
Amounts are unchanged throughout — this section set `rule_id` and `minutes` and
nothing else.

| Møde | Dato | Medlem | kr. | Før | Efter | Kilde | 50+5n? |
|---:|---|---|---:|---|---|---|---|
| 21 | 2025-05-31 | Kasper | 100 | `historisk` | `for-sent` (10) | treasurer | ✓ |
| 21 | | Rasmus *(Holst)* | 95 | `historisk` | `for-sent` (9) | treasurer | ✓ |
| 21 | | Anders *(Tørring)* | 80 | `historisk` | `for-sent` (6) | treasurer | ✓ |
| 22 | 2025-08-30 | Kasper | 105 | `historisk` | `for-sent` (11) | **note** | ✓ |
| 22 | | Emil | 50 | `historisk` | `skaal` | **note** | n/a |
| 22 | | Rasmus *(Holst)* | 50 | `historisk` | `skaal` | **note** | n/a |
| 22 | | Mads | 200 | `historisk` | `for-sent` (30) | treasurer | ✓ |
| 23 | 2025-10-11 | Emil | 75 | `historisk` | `for-sent` (5) | treasurer | ✓ |
| 23 | | Saaby | 75 | `historisk` | `for-sent` (5) | treasurer | ✓ |
| 23 | | Esben *("Jan")* | 155 | `historisk` | `for-sent` (21) | treasurer | ✓ |
| 24 | 2025-11-21 | Saaby *("Mathias")* | 200 | `historisk` | `for-sent` (30) | treasurer | ✓ |
| 24 | | Esben | 70 | `historisk` | `for-sent` (4) | treasurer | ✓ |
| 25 | 2026-01-24 | Kasper | 60 | `historisk` | `for-sent` (2) | treasurer | ✓ |
| 25 | | Emil | 110 | `historisk` | `for-sent` (12) | treasurer | ✓ **but see 15.6** |
| 25 | | Mads | 185 | `historisk` | `for-sent` (27) | treasurer | ✓ |
| 25 | | Saaby | 60 | `historisk` | `for-sent` (2) | treasurer | ✓ |
| 25 | | Esben | 60 | `historisk` | `for-sent` (2) | treasurer | ✓ |
| 26 | 2026-02-21 | **Lukas** | 50 | `historisk` | **`historisk`** | — | — |
| 26 | | Esben | 60 | *(new)* | `for-sent` (2) | **note** | ✓ |
| 26 | | Rasmus *(Holst)* | 60 | *(new)* | `for-sent` (2) | **note** | ✓ |
| 26 | | Have | 60 | *(new)* | `for-sent` (2) | **note** | ✓ |
| 27 | 2026-04-24 | Saaby | 80 | *(new)* | `for-sent` (6) | **note** | ✓ |
| 28 | 2026-06-26 | Mads | 80 | *(new)* | `for-sent` (6) | **note** | ✓ |
| 28 | | Kasper | 80 | *(new)* | `for-sent` (6) | **note** | ✓ |
| 28 | | Emil | 95 | *(new)* | `for-sent` (9) | **note** | ✓ |
| 28 | | Anders | 65 | *(new)* | `for-sent` (3) | **note** | ✓ |
| 28 | | Have | 50 | *(new)* | `drikkevare` | **note** | n/a |
| 28 | | Rasmus *(Holst)* | 50 | *(new)* | `skaal` | **note** | n/a |
| 28 | | Mads | 50 | *(new)* | `skaal` | **note** | n/a |

**Every amount reconciled. None contradicted its rule.** Read back from
production after writing:

| `rule_id` | rows | kr. | `50 + 5·minutes = amount_kr` |
|---|---:|---:|---|
| `for-sent` | 23 | 2.210 | ✓ all 23 |
| `skaal` | 4 | 200 | flat 50 ✓ |
| `drikkevare` | 1 | 50 | flat 50 ✓ |
| `historisk` | 1 | 50 | — |
| | **29** | **2.510** | |

Per meeting, with the five spreadsheet columns still at their own sums:

| Møde | Lead | kr. | Sheet column |
|---:|---|---:|---|
| 21 | Esben | 275 | 275 ✓ |
| 22 | Lukas | 405 | 405 ✓ |
| 23 | Oskar | 305 | 305 ✓ |
| 24 | Emil | 270 | 270 ✓ |
| 25 | Saaby | 475 | 475 ✓ |
| 26 | Anders | 230 | 50 — **+180 the sheet never had** |
| 27 | Rasmus | 80 | — **new** |
| 28 | Esben | 470 | — **new** |
| | | **2.510** | **1.780 collected** |

### 15.4 What the general assembly note contained

The image referenced as "Esben lead (GF)" is a phone note headed **Bøder**,
timestamped **27.06.2026 11.41** — the morning after the general assembly
(møde #28, 2026-06-26, Propaganda). That timestamp is itself corroboration: it
dates the note to the meeting it belongs to, independently of where the file sat.

Verbatim:

```
Møder for sent:
Mads = 6 min = 80
Kasper = 6 min = 80
Emil = 9 min = 95
Anders = 3 min = 65

Restaurant:
- Have køber øl alene
- Holst og Mads drikker før lead skåler
```

The four late arrivals carry **both** minutes and amount, and all four
reproduce under 50 + 5·min. That is the cleanest evidence in the whole exercise:
the Lead did the regulation's arithmetic himself, on the night, and it agrees
with the code four weeks later.

The **"Restaurant"** half is the mirror image of the sheet's problem — offences
named in words with **no amounts beside them**. Both rules are flat 50 kr with
no per-minute term, so the amount follows from the regulation exactly rather
than being estimated: a named offence fixes its own price. `Have køber øl alene`
is `drikkevare` (a different drink from the Lead's during the meal, waivable
with his consent — and he is the man who wrote it down as a fine);
`Holst og Mads drikker før lead skåler` is `skaal`, for both of them.

**Mads is therefore fined twice at møde #28** — 80 kr late and 50 kr for
toasting early. The regulation allows it: the cap is one fine per *offence* per
meeting, which is also the table's unique key `(record_id, member_name,
rule_id)`.

All seven are on members recorded **present** at møde #28, which is that
offence's own precondition. All ten members attended.

### 15.5 Oskar — noted twice, charged nothing, in both records

Lukas's notes fine **Oskar 75 kr.** under his own lead (møde #23) and **200 kr.**
under Emil's (møde #24). **Neither appears in the spreadsheet** — not in the
column totals, not in a row of his own, because he has no row — and **neither
was imported here.** 275 kr. noted, 0 kr. charged.

This is **the first independent evidence that the founding father's exemption
was practised and not merely stated.** Until now §12's exemption rested on
Lukas's ruling of 2026-07-29 alone, made a year after the fact. The notes show
the Leads going on recording his offences exactly like anyone else's while the
treasurer never billed a krone of them — two people behaving consistently with
the rule, contemporaneously, without writing the rule down.

Recording them now would invent a debt the club spent two years not collecting.

### 15.6 What did not reconcile, and what stays open

**One row disagrees with its own source, and it is flagged rather than
resolved.** **Emil's 110 kr. at møde #25.** The sheet stores that cell as
`{=60+50}` — the treasurer's own note that it was **two bundled offences**
(§2, §11.3). Recorded now as a single twelve-minute late arrival, it satisfies
both the formula and Lukas's answer. But it **cannot be two late arrivals**: the
regulation caps one fine per offence per meeting. So either the `=60+50` was
arithmetic convenience rather than two offences, or one of the two parts was
*not* a late arrival and the blanket answer does not reach it.

The krone total is identical under both readings and no member's balance moves,
which is why it is recorded and flagged rather than held back. **If Lukas can
remember that one evening specifically, it is worth one question.**

**`Jan (Esben)` — most probably a guest, unconfirmed.** The notes read
"Jan (Esben): 155kr" under Oskar's lead. There is **no Jan anywhere in the
club's data** — not in `members`, not in any of the 261 attendance rows. §4
Stk. 2 requires a prospective member to attend one event as a guest first, so
the coherent reading is that Jan was Esben's guest and the parenthesis names the
**member answerable for the fine**, which is how the sheet booked it: 155 kr. in
Esben's row. Nothing was changed on the strength of it — the row was already
Esben's and it stays Esben's. Recorded because it is the only name in the club's
fine history that belongs to nobody in the club.

**One fine still carries `historisk`: Lukas's own 50 kr. at møde #26.** The
voluntary fine he transferred as treasurer (§14.4). It stays unknown on purpose
— 50 kr. is late arrival at zero minutes *and* exactly what `skaal` and
`drikkevare` cost, so the arithmetic decides nothing, and his answer was about
the fines that had been blocked, not about his own.

**Møde #25 has no note at all.** The club's most expensive evening — 475 kr.
across five members — is covered only by the treasurer's blanket recollection,
not by anything written on the night. It is the weakest block in the table above
and is marked `treasurer` throughout for that reason.

**Still open and unchanged by this section:** §5.3's 400 kr., §14.5's ninth
member and his retroactive buy-in, and questions **7** and **9**. Questions
**4** and **10** are now answered.

### 15.7 How it was written, and how it renders

`supabase/migrations/20260730120000_fine_reasons_from_lead_notes.sql`, applied
to production `urlabzyihqrsdeasvrfe`. **`UPDATE` of `rule_id`/`minutes` on
existing fines, plus `INSERT` of the eleven genuinely new ones, and nothing
else.** `attendances` (261), `attendance_records` (28), `members` (10) and
`payments` (13 / 13.280 kr.) were counted before and after and are unchanged. No
`amount_kr` was written anywhere.

Re-runnable, and verified so by running it twice: the updates are guarded on
`rule_id = 'historisk'`, so a second pass matches nothing and a correction the
treasurer later makes in the app is never quietly reasserted — the same
reasoning as T068's `on conflict do nothing`. The second run left 29 rows /
2.510 kr. / 1 `historisk`, unchanged.

Guarded for other databases on **`id` + `lead` + `meeting_date` together**, not
on `id` alone. A migration runs everywhere, and a bare existence check would
happily hang this club's fines off some other database's record 26. On a fresh
stack or in CI the whole file is a no-op, which is the correct outcome rather
than an error: one club's history is not part of the schema.

**Rendering.** `rule_id` is free text with no constraint and `src/data/rules.ts`
is what the UI renders, through `describeRule()`. A fine that has gained a real
rule now reads as the regulation's own words — `For sent fremmøde`,
`Skål før Leads første skål`, `Bestille en anden type drikkevare end Lead under
maden` — and `historisk` continues to read as
`Historisk bøde — forseelse ikke registreret` rather than as a blank cell beside
an amount. `/oekonomi` never selects `rule_id` at all (it reads `member_name,
amount_kr, record_id`), so none of the money on that page could be affected by
this either way; what changed there is the **totals**, from the eleven new rows.

The club's 28 classified fines are pinned as a table in
`src/data/rules.test.ts`, each row carrying its **provenance** (`note` or
`treasurer`) and asserted against `fineAmount()`. The suite therefore re-proves
the 50 + 5n corroboration on every run: if `FINE_RULES` is ever amended without
dating the change, these historical amounts stop reproducing and it goes red.
That is deliberate — a rate change must never silently rewrite what a member was
charged in 2025. `npm test` is at **327**.

---

## 16. The bank statement — T076, 2026-07-30

The club's real ledger, for the first time. Every transaction on the
Erhvervsklub account from the first payment to 30.07.2026: **90 lines, closing
15.080,00 kr.** Everything in §0–§15 was read off a spreadsheet, a screenshot
and the treasurer's memory; this section is read off the account.

### 16.1 Lead first: it ties out, to 200 kr.

**The club's books now reconcile to the bank exactly, and the only figure
outstanding is 200 kr. that Lukas had already named.**

```
13.100  kontingent settled, June 2025 – July 2026
+1.780  bøder collected, February 2026
------
14.880  reconciled            = the balance Lukas photographed 27.07 ✓
  +200  Rasmus, settling August 2026 — held out on purpose
------
15.080  bank, 30.07.2026      = the statement's own closing Saldo ✓
```

Against 13.300 kr. of kontingent charged across those fourteen months, **200 kr.
is unpaid: Anders's July 2026.** He has changed bank (Lukas, 2026-07-30), so it
is known rather than an error, and he is the **only member with anything
outstanding in fourteen months.** Every month from June 2025 to June 2026 is
settled in full, by every member the club charged.

That is the whole of the dues reconciliation. Nothing else is missing, nothing is
unexplained, and no figure was adjusted to make it close.

### 16.2 Reading the file, and attributing 87 transfers

The export is **Latin-1, semicolon-delimited, Danish decimals** and was served as
though it were UTF-8, so `Beløb` arrives as `Bel?b` and `Tørring` as `T?rring`.
Decoded rather than pattern-matched around: the damaged bytes are inside member
names, and a reader that skips them cannot tell `Anders Tørring Hanse` from
anything else.

Two integrity checks before a krone of it was used. The `Saldo` column is the
exact running total of `Beløb` down all 90 rows, and every row's `Status` is
`Udført` — no pending transaction is being counted as money. The implied opening
balance is **2,61 kr.** (see §16.6).

Of the 90 lines, **87 are kontingent, 2 are bøder and 1 is the sweep.** Payer
names sit in the transfer text and are wildly inconsistent — `Kontingent Kasper`,
`Kasper kontingent`, `Kasper jun-sep`, `Emil bødekasse`, `Kontingent - Esben
Clausen`, `Kontingent - Esben C.` — but **85 of the 87 name their payer.** The
other two are inferences, and they are marked as such wherever they appear:

**`Overførsel` × 3 = Mads** (1.200 on 01.05.2026, 200 on 02.06, 200 on 02.07).
Lukas, 2026-07-30: Mads is the only member whose transfers carry no name. The
arithmetic corroborates it independently and exactly — his three transfers total
**1.600 kr., which is precisely what the club charged him** for June 2025 through
July 2026, with nothing over and nothing short. A wrong attribution here would
have to be wrong by a multiple of the club's own rate to look like this.

**`Ekstra kontingent i juni (v...` 100 kr. on 03.06.2026 = Esben**, by
elimination on a closed set. Every other member's June 2026 is complete to the
krone from named transfers; Esben's June is 100 kr. short; the statement has
exactly one unattributed 100 kr. in June. And **nobody is over-paid**, which
rules out the alternative that a member paid twice. The text itself — *extra
kontingent in June* — is what a rate-rise top-up would say.

**Caveat, stated because it is the one dues krone in the statement whose payer is
inferred:** no monthly total depends on it. June 2026 settles at 1.800 kr. either
way. Only Esben's own column moves, and only by 100 kr.

### 16.3 When each member's dues began — and why it is not `joined_on`

§9 Q8 asked when the ninth member joined and §14.5 recorded Lukas's answer from
memory: *nine from June 2026, eight before.* **The bank refines it by one
month.** Christian Have's first transfer is **04.05.2026 for 100 kr.** — May's
rate — and his three transfers total 500 kr., which is May at 100 plus June and
July at 200, exactly. Nine payers from **May** 2026, not June.

`members` now carries a nullable **`dues_from`**, additive and guarded, which is
the schema change §14.5 specified and declined to make without evidence. This is
that evidence.

| Member | `dues_from` | What fixes it |
|---|---|---|
| Lukas, Rasmus, Kasper, Esben, Saaby, Emil, Anders | **2025-06-01** | Each one's first transfer is 400 kr. between 30.08 and 25.09.2025 = four months at 100 kr., and two of the seven wrote the months into the transfer text: `Kasper jun-sep`, `Emil juni-september` |
| Mads | **2025-06-01** | His 1.200 kr. of 01.05.2026 is twelve months at 100 kr. — June 2025 through May 2026 — with no remainder. Liable from the start, paid late |
| Have | **2026-05-01** | First transfer 04.05.2026, 100 kr.; 500 kr. total = May + June + July exactly |
| Oskar | **null** | §12's founding father pays no kontingent. There is no month to charge him, so there is no date — absent from the list rather than present with a null |

**The column is named for dues liability, not for joining, and that is a finding
rather than fussiness.** The statement documents when the club started *charging*
each man and nothing else, and this club's own history says the two dates belong
to different questions:

- **Have has attended since møde #3** and was fined 60 kr. at **møde #26 on
  2026-02-21** — three months before his first kontingent transfer. Whatever
  changed in May 2026, he did not arrive then. (Worth one question to Lukas: what
  did change? §4 Stk. 2 has a prospective member attend as a guest first, and a
  guest earns no anciennitet under §10 Stk. 3 — but he holds six attendances.)
- **Oskar has attended 22 evenings** and will never carry a value here.
- **The club's first meeting on file is 2022-10-29**, roughly three years before
  the account opens. June 2025 is when kontingent started, not when seven men
  joined.

Writing `2025-06-01` into a column called `joined_on` would have put a false
joining date on nine members, contradicted by `attendances`, to satisfy a name.
Anciennitet is measured by attendance (§11), so nothing else was waiting for a
joining date.

**What it fixes.** `/oekonomi` charged today's nine payers across the whole
history, which §13 measured as **1.200 kr. of kontingent the club never
charged** — the largest remaining distortion in the books. `buildLedger` now asks
`payingMembersIn(roster, month)` per month. A member with no `dues_from` is still
charged across the whole window, so a database that has not run the migration
behaves exactly as it did before: losing the column must cost precision, never
turn the club's income to zero.

### 16.4 The accrual decision, said out loud

**`payments.month` records the month a payment settles, not the month the money
arrived.** The column has said so since it was created — *"The month this
settles, as the first of that month"* — and until this statement arrived, nothing
the club kept could tell the two apart.

So **a catch-up transfer is allocated across the months it was for**, oldest
first. Mads's 1.200 kr. of 01.05.2026 settles June 2025 through May 2026 at
100 kr. a month. In the monthly view and in the graphs, **Mads appears as having
paid consistently throughout — because by any reading that matters, he has.**

This has to be said plainly, because the honest version and the dishonest version
produce the same picture:

- **The bank total does not move.** Allocation redistributes a payment across
  months; it cannot create or destroy a krone. The rows sum to 14.880 kr., which
  is the statement's own closing balance less one held-out transfer, and the test
  suite asserts it against the real statement on every run.
- **What changes is the monthly view**, which stops recording a man as eleven
  months delinquent and then wildly overpaid, and starts recording what happened:
  he owed those months, and those months are now paid.
- **The difference between the two readings is evidence.** *Allocated to the
  months it settles* is a claim about what a payment was for, carried by the
  bank's own transfer text (`jun-sep`, `juni-september`) and by arithmetic that
  closes to the krone against a per-member total. *Moved to make a graph look
  nicer* is a claim about nothing. If the 1.200 had been 1.150, or had left a
  remainder, or had arrived from a member with no arrears, none of this would
  apply and the section would say so instead.

`src/data/allocation.ts` implements it and `allocation.test.ts` runs it against
all 87 transfers, so the figures in this section are reproducible rather than
asserted. It **throws** rather than absorbing money it cannot place — a transfer
from a member the club charges nothing, or one that settles no month inside the
horizon, is reported and not rounded away.

**One deliberate limit: fine receipts are not allocated this way.** The 1.780 kr.
stays in February 2026, the month it was collected, and is not spread back across
the six evenings it paid for. Three reasons, and the first is decisive: the fine
*charges* are already dated to their own meetings in `fines` (T071), so
re-spreading the *receipt* would state the same money twice in two tables. The
Bødekasseregulativ also makes collection a quarterly event rather than a monthly
one, and the club's own sheet and annual report both book the 1.780 as a single
February figure. **Flagged as a judgement rather than a fact** — if Lukas wants
the fine receipts spread to the evenings they settle, it is one more allocation
and nothing about the total changes.

### 16.5 The fines: 1.780 collected, 2.510 incurred, and they stay apart

The statement is the first **independent** confirmation of the collected figure.
`Emil bødekasse` **235 kr.** on 09.02.2026 and `Bøder` **1.545 kr.** on
16.02.2026 sum to **1.780 kr.**, and the decomposition the sheet's formula
`E10 = 700+1545+235` implied (§3.3) is now visible as two actual transfers on two
actual dates. §3.3's reasoning was correct three months before the evidence
arrived, including which of the two lumps Emil's own 235 was.

**The two quantities are not merged, and must never be:**

| | kr. | What it is |
|---|---:|---|
| Collected | **1.780** | Money in the bank. The annual report's figure, now bank-confirmed |
| Incurred | **2.510** | What the club charged, after T075 read the Leads' notes |
| Difference | **730** | Fines a Lead noted and nobody ever billed — **money the club is owed** |

A reconciliation's natural pull is to make the two agree, and here that would
mean quietly writing off 730 kr. of the club's own money. Nothing in this task
touched a fine row: `fines` was counted before and after at **30 rows / 2.510
kr.** and is unchanged. The 730 kr. is still Lukas's decision (§15.1), not a bug.

### 16.6 `Til Eget forbrug` −2,61 — not the club's money

The only outgoing in the account's whole life, and the `Saldo` column settles what
it was. The balance **before** it is 2,61 kr. and **after** it is 0,00 — on
30.08.2025, the same day the club's first 400 kr. arrived. It is the account being
**swept to zero of a residue that predates the club**, to the owner's own use,
which is exactly what `Til Eget forbrug` says.

**The club's books should not carry it.** It is not the club's money; `payments`
is whole kroner and could not hold 2,61 faithfully in any case; and §8's picture
of a club with no operating costs is **borne out rather than contradicted** — 89
of the 90 lines are credits and the ninetieth is not an expense. The club's
ledger opens at 0,00, which is precisely where the statement's own Saldo starts.

### 16.7 The oddities, resolved rather than smoothed

Every one of them turns out to be the same two mechanisms: **two members pay a
month in advance** (§4 Stk. 3 has kontingent paid in advance), and **the rate rose
from 100 to 200 kr. in June 2026** mid-rhythm.

| Oddity | What it is |
|---|---|
| **Rasmus paid twice, 29. and 30.04.2026** | He has paid a month ahead since October 2025. 29.04 settles May; 30.04 is the first 100 of June, whose rate had doubled, and 28.05 supplies the second 100. No overpayment: his total is exactly the club's charge |
| **`Ekstra kontingent i juni` 100 kr., 03.06** | Esben's top-up for the same rate rise (§16.2) |
| **Kasper 100 on 02.06 and 100 more on 06.06** | The same rate rise again, in two transfers four days apart. His total is exact |
| **Lukas 100 on 29.05 and 100 on 04.06** | And again. Four of the nine members paid June's 200 kr. in two pieces |
| **The February 700** (§9 Q7: *did someone miss February?*) | **Nobody did.** Seven members were transferring at the time and 7 × 100 = 700 exactly. The sheet charged eight. The eighth was Mads, who settled his February with the 01.05.2026 catch-up — so February is now fully settled at 800 |
| **April and May at 900** (§13) | The bank says **800 and 900**: eight payers in April, nine from May when Have starts. One of the sheet's two hundreds was simply May's |
| **§5.3's 400 kr.** | **Answered, and the doc's preferred reading was wrong.** §5.3 called explanation (a) "the more likely" — two payments hidden below the screenshot's cut, dated 1 July. It is **(b)**, and the statement names them: **Rasmus 29.06 and Lukas 30.06, 200 kr. each, both settling July**, arriving after the sheet was saved on 2026-06-09 and before 1 July. Neither the sheet nor the screenshot could see them. Both closing figures are right about different things: **13.280 kr. is what the club had earned through June 2026** — exactly the annual report's total, now reproduced from the bank — and **13.680 kr. is what was in the account on 30 June.** The 400 kr. between them is July's dues, paid early |

**The sheet's `Faktisk beholdning` was never a bank balance.** §11.1 verified it
as the exact running total of `Indbetalinger`, which is true — but that makes it
an accrual roll-up of 800 kr. a month, and **only its final cell coincided with a
figure the bank ever showed**: 13.280 kr. was the balance on 06.06.2026, three
days before the sheet was last saved. Every other cell in that column differs
from the account. The column named *actual holdings* held nothing of the kind.

### 16.8 Per member, June 2025 – July 2026

Charged at 100 kr./month before June 2026 and 200 kr./month from June 2026
(`DUES_SCHEDULE`), and only to members the club charges — Oskar pays nothing.

| Member | `dues_from` | Transfers | Paid | Charged | Settled | **Outstanding** | Prepaid |
|---|---|---:|---:|---:|---:|---:|---:|
| Anders | 2025-06 | 10 | 1.400 | 1.600 | 1.400 | **200** | 0 |
| Emil | 2025-06 | 11 | 1.600 | 1.600 | 1.600 | 0 | 0 |
| Esben | 2025-06 | 12 | 1.600 | 1.600 | 1.600 | 0 | 0 |
| Have | 2026-05 | 3 | 500 | 500 | 500 | 0 | 0 |
| Kasper | 2025-06 | 12 | 1.600 | 1.600 | 1.600 | 0 | 0 |
| Lukas | 2025-06 | 12 | 1.600 | 1.600 | 1.600 | 0 | 0 |
| Mads | 2025-06 | 3 | 1.600 | 1.600 | 1.600 | 0 | 0 |
| Rasmus | 2025-06 | 13 | 1.800 | 1.600 | 1.600 | 0 | **200** |
| Saaby | 2025-06 | 11 | 1.600 | 1.600 | 1.600 | 0 | 0 |
| Oskar | — | 0 | 0 | 0 | 0 | 0 | 0 |
| **Total** | | **87** | **13.300** | **13.300** | **13.100** | **200** | **200** |

Emil's 235 kr. of bøder is not in his row; it is not kontingent.

### 16.9 What was written to `payments`, and what it replaced

The sheet was a 2026-06-09 snapshot and is superseded for every month it covers.
`amount_kr` becomes what settles in that month; `bank_balance_kr` becomes **the
statement's own closing Saldo for that calendar month** — real bank data, which
is what the column has always meant.

| Month | was | now | was balance | now balance | Why |
|---|---:|---:|---:|---:|---|
| 2025-06 | 800 | 800 | 800 | **0** | Kontingent paid retroactively 30.08–25.09; the account was empty |
| 2025-07 | 800 | 800 | 1.600 | **0** | Same |
| 2025-08 | 800 | 800 | 2.400 | **400** | Real month-end balance |
| 2025-09 | 800 | 800 | 3.200 | **3.000** | Real month-end balance |
| 2025-10 | 800 | 800 | 4.000 | **3.700** | Real month-end balance |
| 2025-11 | 800 | 800 | 4.800 | **4.400** | Real month-end balance |
| 2025-12 | 800 | 800 | 5.600 | **5.100** | Real month-end balance |
| 2026-01 | 800 | 800 | 6.400 | **5.800** | Real month-end balance |
| 2026-02 | 2.480 | **2.580** | 8.880 | **8.280** | 800 of dues, not 700: Mads's February arrived with his catch-up. Fines unchanged at 1.780 |
| 2026-03 | 800 | 800 | 9.680 | **8.980** | Real month-end balance |
| 2026-04 | 900 | **800** | 10.580 | **9.780** | Eight payers, not nine — the ninth starts in May |
| 2026-05 | 900 | 900 | 11.480 | **11.780** | Nine payers for the first time |
| 2026-06 | 1.800 | 1.800 | 13.280 | **13.680** | The 400 kr. of §5.3: July paid early on 29.–30.06 |
| 2026-07 | *(new)* | **1.600** | — | **15.080** | 1.600 of 1.800 charged; Anders short 200 |

Net effect on the total: +100 (February) −100 (April) +1.600 (July) = **13.280 →
14.880 kr.**

**No 2026-08 row was written** for Rasmus's 200 kr. of 30.07. A month in progress
does not belong in a ledger that reports what the club is owed, and the club's
members transfer on different days — eight of them would read as delinquent for a
month that has barely begun.

`bank_balance_kr` and the running total of `amount_kr` now differ on purpose, and
the gap is the timing float: negative in the retroactive months (earned before it
arrived), positive at the end (paid before it was earned). The two can only agree
by accident in a club where two members pay in advance and one paid a year in
arrears.

### 16.10 Read back from production after writing

Applied to `urlabzyihqrsdeasvrfe` as
`supabase/migrations/20260730160000_bank_reconciliation.sql`.

| Check | Value |
|---|---|
| `payments` rows | **14** |
| `sum(amount_kr)` | **14.880** — the reconciled balance, and Lukas's 27.07 photograph |
| Final `bank_balance_kr` | 15.080 — the statement's closing Saldo, including August's 200 |
| `members.dues_from` set | 9 of 10; Oskar null |
| `fines` | 30 rows / **2.510 kr.** — unchanged |
| `attendances` / `attendance_records` / `members` / `news` / `events` / `profiles` | 261 / 28 / 10 / 9 / 12 / 9 — all unchanged |
| `members.status` | unchanged, all ten |
| Second application | **total no-op** — 0 rows written, verified by re-running with a sentinel note |

The `payments` updates are guarded on **the values they replace** — a row is
rewritten only while it still holds the spreadsheet's amount *and* the
spreadsheet's balance — so the file applies exactly once and a correction the
treasurer later makes in the app is never quietly reasserted. Same reasoning as
T068's `on conflict do nothing` and T075's `rule_id = 'historisk'`. The
`members` and insert statements are additionally guarded on the club's own ten
names, so on a fresh stack or in CI the whole file adds a nullable column and no
rows.

### 16.11 What did not tie out, and what is now open

**Nothing in the dues failed to reconcile.** Every krone of the 87 transfers is
allocated to a month the club charged, and every month the club charged is
settled except one. That is worth stating explicitly because it is unusual, and
because the honest finding here would have been the opposite.

Carried forward, in order of how much they matter:

1. **Anders owes 200 kr.** for July 2026. Known (bank change), and the only
   outstanding kontingent in fourteen months. Whether to chase it is not a
   database question.
2. **730 kr. of fines noted and never billed** (§15.1). Unchanged by this
   section, and still Lukas's decision.
3. **`Ekstra kontingent i juni` is attributed to Esben by elimination**, not by
   name. No monthly total depends on it; only Esben's own column would move, and
   only by 100 kr. One question would close it.
4. **Have attended for over two years before paying kontingent** — møde #3
   onwards, six attendances, fined at møde #26 in February 2026, first transfer
   May 2026. What changed in May? This is the one place the bank raises a
   question the club has never been asked rather than answering one.
5. **The fine receipts are booked where they were collected, not where they were
   incurred** (§16.4). A judgement, flagged; reversible in one allocation.
6. **The annual report's closing balance of 13.280 kr.** is right as an accrual
   figure through June 2026 and 400 kr. below the account's 30 June balance.
   Whether the report gets a footnote is the club's call, not a correction.

**Closed by this section:** §9 **Q3** (the 400 kr. — explanation (b), and the two
transfers named), **Q7** (nobody missed February; the club had seven payers),
**Q8** (nine payers from **May** 2026, refining the remembered June), and **Q9**
(the unnamed `Overførsel` is Mads, corroborated to the krone). §14.5's schema
change is done, and its 1.200 kr. distortion is gone.

**Also worth recording, found in passing and not this task's work:** `fines`
holds **30** rows where §15.3 tabulates 29. The money is identical at 2.510 kr.
Emil's 110 kr. at møde #25 — §15.6's one flagged row — is now stored as
**60 kr. `for-sent` (2 min) + 50 kr. `skaal`**, which is exactly what the sheet's
`{=60+50}` said it was. Somebody re-recorded that meeting in the app after T075,
and in doing so answered §15.6. Nothing was changed here; the docs were simply
one row behind the database.

## 17. August to October 2026 — from the app's own books and the treasurer's screenshots

**Read this first: the August workings were never written down.** The migration that
put August into `payments` — `20260808052337_august_2026_statement.sql` — cites this
section, ran against production at 05:23 on 2026-08-08, and was recovered from the
database nine hours later; the statement it was read from (01.06–04.08.2026, closing
16.880,00 kr.) was never committed and is not available here. So §17.1 is
reconstructed from that migration's own notes and from what `payments` holds, not
from the bank. §17.2 is September, and its whole source is in the repo.

### 17.1 August 2026 — as the migration recorded it (T081)

Nine of nine paid, and the last outstanding kontingent in the club's history —
Anders's July, §16.11 item 1 — settled with it: his 400 kr. of 03.08 covers July and
August together.

| Day | Who | kr. | Running, from 15.080 on 30.07 |
|---|---|---:|---:|
| 30.07 | Rasmus | 200 | *already inside 15.080 — §16.1's held-out 200* |
| 31.07 | Lukas | 200 | 15.280 |
| 03.08 | Esben | 200 | 15.480 |
| 03.08 | Anders — July **and** August | 400 | 15.880 |
| 04.08 | Emil, Kasper, Mads, Have, Saaby | 5 × 200 | 16.880 |

```
15.080  bank, 30.07.2026 (§16.1) — includes Rasmus's August
+1.800  seven × 200 (Lukas, Esben, Emil, Kasper, Mads, Have, Saaby) + Anders's 400
------
16.880  bank, 04.08.2026 = the migration's own closing figure ✓
```

What was written: July's row 1.600 → 1.800 with its note rewritten and
`bank_balance_kr` deliberately left at 15.080 (what the account held on 30.07, which
is what the column means); an August row of 1.800 / 16.880. `payments` went 14 → 15
rows, 14.880 → 16.880 kr. **For the first time the running sum of `amount_kr`
equalled the bank** — because nobody had paid September ahead and nothing was
outstanding. Two figures that agree by timing, not by rule (§16.9).

### 17.2 September 2026 — the screenshot of 05.09 (T089)

**Lead first: it ties out exactly, with three of nine transfers inferred rather
than seen.**

```
16.880  bank, 04.08.2026 (§17.1)
+1.800  nine × 200 kr. — September kontingent, nine payers
------
18.680  bank, 04.09.2026 = the screenshot's Saldo ✓
```

Lukas sent a screenshot of the account (*Erhvervsklub konto*; *Kommende betalinger
0,00*; section *September 2026*). Six rows of 200,00 are visible, each with the
running balance beside it:

| Day | Bank text | kr. | Saldo after |
|---|---|---:|---:|
| 04.09 | Christian Have | 200 | 18.680,00 |
| 02.09 | Mathias Saaby | 200 | 18.480,00 |
| 02.09 | Overførsel — Mads, per §16.2 | 200 | 18.280,00 |
| 02.09 | Kontingent Kasper | 200 | 18.080,00 |
| 02.09 | Emil kontingent | 200 | 17.880,00 |
| *(cut off)* | Anders Tørring | 200 | *(17.680,00 by subtraction)* |

That is 1.200 kr. seen. The balance before Anders's transfer is 17.680 − 200 =
17.480, which is **600 kr. above the 04.08 figure** — three transfers of 200 that the
screenshot does not reach. Who: the three members who paid before the 4th in August
as well — Rasmus (30.07), Lukas (31.07), Esben (03.08) — and nobody else is left:
nine payers, six seen, three to place. **This is arithmetic, not sight**, and the
row's note says so. One look at the statement for 05.08–01.09 closes it. **Closed
2026-10-24 (§17.7): all three seen — Rasmus 28.08, Lukas 31.08, Esben 01.09 — and
Anders's own transfer is dated 01.09.** If any of
the three is not there, the September row's 1.800 is 200 too high per absent member
and the bank holds 200 from someone or something else.

What is *not* in the 1.800: none of the bowling fines of 08.08 (§17.3). 600 does not
decompose into any combination of 150, 115, 50 and 50, and 1.800 is exactly nine
dues.

**What was written.** One row, `2026-09-01 / 1.800 / 18.680`, guarded on the club's
ten names and `on conflict (month) do nothing`, the same shape as August. Applied to
production on 2026-09-05 as version `20260905103847` and committed in the same hour
as `supabase/migrations/20260905103847_september_2026_statement.sql` — the version
in the filename is the one `supabase_migrations.schema_migrations` holds, so a
`supabase db reset` neither re-runs nor skips it (the August lesson; STATUS.md
check 1). A second application against production wrote **0 rows**, verified with a
sentinel note.

`bank_balance_kr` is the **4th-of-the-month balance** for August and September, not
the calendar month's close that §16.9 defines the column as and that every earlier
row holds. It is the balance on the day the treasurer looked, both times. Recorded so
nobody "corrects" the older rows to match the newer, and so the September figure can
be replaced by the 30.09 close when a statement shows it — `amount_kr` would not
move.

**What the page says now.** Klubkassen: **18.680 kr.**, the sum of `amount_kr`, and
for the second month running exactly what the bank holds. The ledger runs through
September with nine payers throughout since May 2026 and no kontingent outstanding.

### 17.3 The fines moved on 08.08, and the sections above did not

`fines` is **36 rows / 2.875 kr.**, not the 30 / 2.510 that §16.10 read back.
Møde #29 — 2026-08-08, the bowling evening, record id 30, lead Mads — added six rows
in the app and by the ad-hoc migration:

| Member | Rule | kr. | Note |
|---|---|---:|---|
| Esben | aftalt | 100 | Tabte 1. runde i bowling |
| Esben | aftalt | 50 | Tabte 2. runde i bowling mod det andet hold |
| Kasper | aftalt | 50 | same |
| Lukas | aftalt | 50 | same |
| Saaby | aftalt | 50 | same |
| Kasper | for-sent | 65 | 3 minutes |

365 kr., none settled. So the three figures the Klubkassen card computes are now
**2.875 pålagt, 1.780 opkrævet, 1.095 udestående** — 730 from møder #26–#28 plus
365 from #29. The card is live and right; the paragraphs above that say 2.510 / 730
are right for the date each one carries.

### 17.4 Still open after this

1. ~~**The three unseen September transfers** (§17.2). One statement page closes it.~~
   **Closed 2026-10-24 (§17.7):** seen — Rasmus 28.08, Lukas 31.08, Esben 01.09.
2. **1.095 kr. of fines noted and never billed** — §15.1's 730 plus the bowling
   evening. Still Lukas's decision, now four evenings old rather than three.
3. **The August statement itself** is not in the repo, so §17.1 is a reconstruction.
   **Since 2026-10-24 the August transfers are seen** on the running-balance chain in
   §17.7, and they match §17.1 name for name; the statement file itself is still not
   here.
4. **`bank_balance_kr` means two things** — month-end close through July, day-of-check
   balance for August and September. Harmless to the page, which never reads it, and
   noted above so the next statement can make it one thing again.

### 17.5 Have's buy-in: §16.11's "owes nothing" was the bank's view, not the club's

**Lead first: Christian Have owes the club 1.100 kr. of kontingent, and since
2026-09-05 the books say so.** Eleven months, June 2025 to April 2026, at the
100 kr. rate then in force; plus 110 kr. of fines (§17.3), 1.210 kr. in all.

**How it was lost.** Lukas, 2026-07-29 (§14.5): the ninth member *"must still buy
in retroactively — he is treated as though he had paid kontingent all along, but he
has not actually paid."* T076, the next day, read the bank statement: Have's three
transfers (04.05, 02.06, 02.07.2026: 100 + 200 + 200) total exactly what he had been
*billed* from May 2026, and concluded — §16.11, T076's task file, STATUS.md — that
"there is no receivable; Have owes nothing; the arrears were Mads's." Mads's arrears
were real and were paid. But a man's transfers matching his bills shows he paid what
he was asked for; it says nothing about an agreement the bank never billed. The
reconciliation overruled a stated fact with an inference, and it stood for five
weeks until Lukas asked what Have owes: *"Jo men i de udestående Have har ift. at
han startede senere i klubben. Vi har talt tidligere om det."*

**The figure**, never written down before, on the club's own arithmetic and the
precedent Mads set (§16.4: twelve months at 100 kr., 1.200 kr., 01.05.2026):

```
kontingent began        June 2025          (§16.3)
Have first billed       May 2026           (first transfer 04.05.2026)
months in between       11                 June 2025 – April 2026
rate in those months    100 kr.            (§4 Stk. 3 as it then read; 200 from June 2026)
------
buy-in                  1.100 kr.          confirmed by Lukas, 2026-09-05
```

**Where it lives.** `members.dues_from` — "the first month the club charges him" —
is now **2025-06-01** for Have, written by
`supabase/migrations/20260905181816_have_dues_from_june_2025.sql` and read back.
That is the column doing its own job: the club charges him from June 2025,
retroactively but charged. Nothing else moved. In particular **`payments` did not**:
his May–July 2026 transfers stay booked to May–July 2026, which is what they were
sent for, so the eleven unpaid months sit where they belong, at the start.

**What the page says now.** `/oekonomi` charges nine members across the whole
history, and its position reconciles to the krone:

```
18.000  kontingent charged, June 2025 – September 2026, nine payers
+2.875  fines incurred (§17.3)
------
20.875  expected
18.680  received (§17.2)
------
 2.195  the club is owed = 1.100 (Have, kontingent) + 1.095 (fines unbilled)  ✓
```

Before this section the same figure read 1.095, the fines alone, and the kontingent
half of the ledger looked whole. It was not.

**Two views, kept apart on purpose.** `allocation.test.ts` models the bank statement
as the bank saw it — `DUES_FROM` is the month each man was first *billed*, Have
2026-05, and against that the only shortfall on 30.07 is Anders's 200 — and the
ledger test at its end charges nine from June 2025 (`CHARGED_FROM`) and finds the
club 2.030 behind at July: 200 + 730 + 1.100. Moving Have to 2025-06 in the
allocator instead would have settled his 2026 transfers against 2025 and rewritten
three reconciled `payments` rows to say so. Billed and charged are different
questions, and the buy-in is exactly the gap between them.

**When he pays.** Allocate the transfer across June 2025 – April 2026, 100 kr. per
month, into `payments` (§16.4), with the bank balance of the month it lands; the
same treatment Mads had. Until then the 1.100 stays on the expected line, which is
where a receivable belongs.

**Reverted the same evening — the papers, not the site.** Lukas, an hour later:
*"Du skal ikke skrive det nogen steder på hjemmesiden. Det er blot så vi har styr på
det. Vi skal lige sikre at Have er med på den."* And again: *"Det skal ikke fremgå af
hjemmesiden endnu. Blot vores dokumentation."* Have has not been asked, so the
1.100 kr. is the treasurer's intention and not yet a charge the club makes. The
whole of the section above stands as the arithmetic and the reasoning; what changed
is where it lives. `dues_from` is back at **2026-05-01**
(`supabase/migrations/20260905182331_have_buy_in_not_on_the_site.sql`, applied and
read back), `/oekonomi` reads the club as owed **1.095 kr.** of fines and nothing
else, and the 1.100 is recorded in `members.note` — a column nothing on the site
selects — and here. `allocation.test.ts` charges nine from June 2025 only in a
comment. The "what the page says now" block above describes the hour it was live
and what it will say again once Have agrees; the migration to make it so is
20260905181816's update, re-issued.

**Open:** Lukas asks Have. Yes → `dues_from` = 2025-06-01 and the page carries it.
No, or a different figure → the note and this section are corrected, and nothing
on the site ever moved.

### 17.6 Møde #30, 11.09.2026 — four late arrivals (T092)

**Lead first: `fines` is 40 rows / 3.305 kr., and the club is owed 1.525 kr. of
fines it has never billed.** The evening added 430 kr., none of it settled.

Lukas, lead of møde #30, the evening itself: *"Bøder til EK møde. Hvor jeg er lead.
I dag. Anders: 2 min · Esben: 5 min · Kasper: 12 min · Emil: 27 min"*. The regulativ
prices late arrival at 50 kr. + 5 kr. pr. minut, and the rows are that and nothing
else — the same arithmetic §15.2 used the other way round, to recover minutes from
fourteen historic amounts:

| Member | Rule | Minutes | kr. |
|---|---|---:|---:|
| Anders | for-sent | 2 | 60 |
| Esben | for-sent | 5 | 75 |
| Kasper | for-sent | 12 | 110 |
| Emil | for-sent | 27 | 185 |
| | | | **430** |

**The evening had to be recorded first.** `attendance_records` ended at #29; the
calendar held `Erhvervsklub #30` on 2026-09-11 with an empty lead. Written by
`20260911163428_moede_30_late_fines.sql` as **record 32** (31 went to the dry run —
a sequence does not roll back), meeting 30, lead Lukas, venue carried from the
calendar row. Five attendance rows at first, present: the lead and the four late.
Three hours later Lukas had ticked Saaby present on the card and asked for the rest
to be listed as absent, which the card cannot write for him (T092, second round), so
`20260911165315_moede_30_evening.sql` wrote the four: **six present, four absent
(Have, Mads, Oskar, Rasmus), ten rows** — 281 / 206 across the table. The venues on
the record are his own typing: Café Understellet, then Ma Cuisine.

The Klubkassen card now computes **3.305 pålagt, 1.780 opkrævet, 1.525 udestående**.
Per member, unsettled, after tonight: Kasper 305, Esben 285, Emil 280, Mads 130,
Saaby 130, Anders 125, Have 110, Rasmus 110, Lukas 50. §17.4's item 2 is now five
evenings and 1.525 kr., and still Lukas's decision.

### 17.7 October 2026 — four screenshots of 24.10 (T094)

**Lead first: it ties out exactly, and this time every transfer is seen.**

```
18.680  bank, 04.09.2026 (§17.2)
+1.800  nine × 200 kr. — October kontingent, nine payers
------
20.480  bank, 24.10.2026 = the screenshots' Saldo ✓   (Kommende betalinger 0,00)
```

Lukas sent four screenshots of *Erhvervsklub konto*, taken 24.10.2026 at 09.37 — the
morning of møde #31 — scrolling from the top of the account back into July. Every row
carries its running balance, so the rows are not just a list, they are a chain:

| Day | Bank text | kr. | Saldo after | Settles |
|---|---|---:|---:|---|
| 02.10 | Overførsel — Mads, per §16.2 | 200 | 20.480,00 | Oct |
| 02.10 | Kontingent Kasper | 200 | 20.280,00 | Oct |
| 02.10 | Emil kontingent | 200 | 20.080,00 | Oct |
| 02.10 | Mathias Saaby | 200 | 19.880,00 | Oct |
| 01.10 | Anders Tørring | 200 | 19.680,00 | Oct |
| 01.10 | Kontingent - Esben C. | 200 | 19.480,00 | Oct |
| 01.10 | Christian Have | 200 | 19.280,00 | Oct |
| 30.09 | Lukas | 200 | 19.080,00 | Oct |
| 29.09 | Rasmus Holst Anderse | 200 | 18.880,00 | Oct |
| 04.09 | Christian Have | 200 | 18.680,00 | Sep |
| 02.09 | Mathias Saaby | 200 | 18.480,00 | Sep |
| 02.09 | Overførsel | 200 | 18.280,00 | Sep |
| 02.09 | Kontingent Kasper | 200 | 18.080,00 | Sep |
| 02.09 | Emil kontingent | 200 | 17.880,00 | Sep |
| 01.09 | Anders Tørring | 200 | 17.680,00 | Sep |
| 01.09 | Kontingent - Esben C. | 200 | 17.480,00 | Sep |
| 31.08 | Lukas | 200 | 17.280,00 | Sep |
| 28.08 | Rasmus Holst Anderse | 200 | 17.080,00 | Sep |
| 04.08 | Mathias Saaby | 200 | 16.880,00 | Aug |
| 04.08 | Christian Have | 200 | 16.680,00 | Aug |
| 04.08 | Overførsel | 200 | 16.480,00 | Aug |
| 04.08 | Kontingent Kasper | 200 | 16.280,00 | Aug |
| *(cut off)* | Emil kontingent | 200 | *(16.080,00)* | Aug |
| 03.08 | Anders Tørring | 400 | 15.880,00 | Jul + Aug |
| 03.08 | Kontingent - Esben C. | 200 | 15.480,00 | Aug |
| 31.07 | Lukas | 200 | 15.280,00 | Aug |
| 30.07 | Rasmus Holst Anderse | 200 | 15.080,00 | Aug |

Emil's August row sits on the edge between two screenshots, name half visible and
date not; its balance is fixed by its neighbours (16.280 − 200 = 15.880 + 200), so
nothing is hidden there. **From 15.080,00 on 30.07 — the closing balance of the T076
statement — to 20.480,00 today, every step is +200 or Anders's +400, and nothing
leaves the account.** 26 transfers, 5.400 kr.

**Rasmus and Lukas pay the coming month at month end**, three months running
(30/31.07, 28/31.08, 29/30.09), and the books have always put those transfers in the
month they settle — `payments.month` is the settle month (§16.4). So their late-
September transfers are October's, and October is nine of nine.

**What it closes from §17.4.**
- **Item 1, September's three inferred transfers — confirmed by sight.** Rasmus
  28.08, Lukas 31.08, Esben 01.09. §17.2's arithmetic was right.
- **Item 3, August — now seen rather than reconstructed**, from 31.07 to 04.08, and it
  matches §17.1 and the August row's note name for name.
- **One small correction the September row's note carries:** it puts Anders on 02.09
  with the others; the bank says **01.09** (the 05.09 screenshot had cut his row off).
  The September row was **not rewritten** — overwriting a club record needs Lukas's
  yes — so the correction lives in the October row's note and here.

What is *not* in the 1.800: any fines. No row on the four screenshots is a fine
payment, which is what §15.1 and §17.6 say: 1.525 kr. noted, not billed.

**What was written.** One row, `2026-10-01 / 1.800 / 20.480`, by
`supabase/migrations/20261024074128_oktober_2026_statement.sql`: guarded on the
club's ten names, `on conflict (month) do nothing`, then a read-back inside the block
that raises — and rolls back — unless every payment to October sums to 20.480 and the
October row is exactly `1.800 / 20.480`. The check is dated to October so a later
month does not break a re-run. Applied to production 2026-10-24; filename version =
the version production recorded.

**Read back from production after writing:** `payments` **17 rows / 20.480 kr.**;
`fines` 40 / 3.305 (1.525 outstanding), `attendances` 281 / 206, records 30, members
10, events 11, news 11 — unchanged.

**What the page says now.** Klubkassen: **20.480 kr.**, and for the third month
running the sum of what the club has collected is exactly what the bank holds. No
kontingent outstanding; nobody has paid November ahead yet (Rasmus and Lukas usually
do at the end of the month).

### 17.8 November and December 2026 — the account extract of 30.12 (T098)

**It ties out exactly, and the only difference is January paid ahead.** Month totals
only: the extract is not in this repository.

```
20.480  collected through October (§17.7)
+1.800  nine × 200 kr. — November
+1.800  nine × 200 kr. — December
------
24.080  sum of payments
  +200  January 2027, paid 30.12 and held out (as §16.9 did for August)
------
24.280  bank, 30.12.2026 ✓
```

The extract covers all of 2026 from an opening balance of 5.100 kr. Its running
balance is unbroken, nothing leaves the account, and no fines were paid after February.
Read back from production after writing: `payments` **19 rows / 24.080 kr.**

**Open:** the last days of December, after the extract was taken, and
the January row, once the club has paid it.
