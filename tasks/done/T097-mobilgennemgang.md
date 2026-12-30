# Task: T097 — phone review of the site, and the faults it found

**Status:** built 2026-12-30, in a pull request, waiting for Lukas's merge. Lukas asked
for a thorough phone-usability review and a test that everything works and is set up
sensibly, then chose *"Ret fejlene og gør koden privat"*.

## What changed
* **Failed reads and sign-ins say so.** With the database paused, login blamed the
  password, /hjem said no meeting was planned and the landing page said there was no news.
* **A retried save finishes the same meeting** instead of creating a second one
  (`alreadyWritten`, `heldAttendance` in `useClubData.ts`).
* **Yesterday's unrecorded meeting stays visible to the admin** for 30 days, under
  "Mangler deltagelse", paired with the records on date.
* **A new page starts at its top**; **Log ud lands on `/`** (leave first, sign out on unmount).
* **Phone:** 16 px in every field (iOS zooms below that), no text under 11 px, lead and
  description on /hjem's next meeting, a half-written new meeting is kept in
  sessionStorage, outstanding fines moved up under Klubkassen, home-screen icon and
  manifest, and the favicon is the club's mark instead of the template's.
* **Repo matches production:** `20261230090000_members_read_finance.sql` commits the
  policies production already had. **Not applied to production and need not be**: it
  changes nothing there.
* `npm update` of react-router and es-toolkit inside their ranges; `npm audit --omit=dev`
  is clean. No new dependency.

## Left for Lukas
* Make the repository private (Settings → Danger Zone). Claude's access cannot. From then
  on Vercel's free plan deploys only commits authored by his GitHub account, so commits
  here are authored as him from this task on.
* Q3 is live again: the free database paused in December. Pay for it, or a daily read.
* No automatic backup exists on the free plan (T000 was never done).
