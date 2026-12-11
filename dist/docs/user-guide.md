# Attendance & Payroll Reconciler — User Guide (non-technical)

## What this is

This tool takes raw attendance punches (from a biometric device or an Excel export) plus your company's rules, and turns them into payroll numbers you can explain: regular hours, overtime, late minutes, absences — and a clear list of everything that needs a human decision before payday.

**Who it's for:** payroll staff, HR, and team leads who currently reconcile punches by eye in a spreadsheet.

## The sample payroll

Open [`../dist/index.html`](../dist/index.html) and a sample two-week payroll for 8 fictional employees is already computed. The four cards at the top show employees reconciled, exceptions to review, total overtime, and absences. The sample deliberately includes a missing time-out, a very late arrival, an unexplained absence, someone who worked a Saturday, and a 2-hour undertime — find them in the **Exceptions to review** list.

## Setting your rules

In the *Set the rules* card:

- **Late grace (minutes)** — how late someone can be before it counts. Default 10.
- **Unpaid lunch (minutes)** — deducted when a shift spans lunch. Default 60.
- **Regular cap (hrs/day)** — hours beyond this per day count as overtime. Default 8.
- **Rest days** — tick the days your company rests (default Saturday/Sunday). Work on a rest day is tracked separately.

Change any rule and every number updates instantly. Try grace 60 and watch the exception count drop — that's the otherwise-good employee who hits traffic.

## Reading the results

- **Payroll-ready summary** — one row per employee: days present/absent/leave, late count and minutes, regular hours, overtime hours, rest-day hours, undertime, flags, and estimated pay (only when an hourly rate is known; estimates use ×1.25 for overtime and ×1.30 for rest-day work — always confirm against your policy).
- **Exceptions to review** — every day that needs a decision, newest policies first: *Missing time-out* (no hours guessed — you decide), *Late*, *Undertime*, *Absent*, *Rest-day work*, *Duplicate rows*.
- **Day-by-day detail** — pick an employee to see each day: in/out times, worked hours, late and overtime minutes, and a note explaining what the rules did.

## Using your own punches

1. Download the sample CSV (*Download sample CSV*) to see the exact format, or prepare yours with columns:
   `employee_id, name, date, time_in, time_out` — plus optional `status` (present/leave/absent), `rate`, `shift_start`, `shift_end`.
2. Dates: `YYYY-MM-DD` or `MM/DD/YYYY`. Times: 24-hour (`08:30`) or 12-hour (`8:30 AM`).
3. Click **Upload attendance CSV**. It reports how many rows loaded and how many were unreadable.
4. Export the **summary CSV** and **exceptions CSV** for payroll, or **Print report** for a paper copy.

## Good to know

- **Your files never leave this page.** Everything is processed in your browser and forgotten on reload — there is no account and nothing is uploaded.
- **Missing punches are never guessed.** If there's no time-in or no time-out, that day earns 0 computed hours and an exception for you to resolve against records.
- **Leave days:** mark `status` as `leave` in your CSV and those days count as leave — not absent, not exceptions.
- **Estimated pay is an estimate.** Multipliers are built-in defaults to start the conversation, not legal advice; check your company policy or labor rules.

## FAQ

**An employee says they worked overtime but this tool shows none.**
Overtime only counts beyond the regular cap *after* the unpaid lunch deduction (e.g. 08:00–18:00 = 10h − 1h lunch − 8h cap = 1h OT). Check the day-by-day detail for that date.

**Why did changing grace change someone's pay?**
Grace doesn't change worked hours — it changes how much of a late arrival is flagged. Regular hours follow actual in/out times; late minutes are reported separately for policy decisions.

**Can I run last month again next week?**
Reloading resets to the sample by design. Keep your exported summary CSV as the record, and re-upload the same punch file whenever you need to recompute.
