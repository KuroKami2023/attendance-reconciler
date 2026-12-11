# CrewTime (Attendance & Payroll Reconciler) — Technical Documentation

## Purpose

A single-file reconciliation engine for employee attendance: punches + schedules + rules in, payroll-ready hours and an exception report out. It exists to make pay-run disputes traceable — every computed minute is attributable to a day, a punch pair, and a rule.

## Architecture

- **Form factor:** one static HTML file (`index.html`), vanilla JavaScript, no backend, no network calls.
- **State:** in-memory only (`state.employees`, `state.rows`). Unlike the sibling tools, nothing persists — reload resets to the seeded sample. This is deliberate: punch files are sensitive, and the demo should never retain them.
- **Pipeline:** `loadSample()` / CSV upload → `reconcile()` → render (KPIs, summary, exceptions, detail). Rule inputs re-run `reconcile()` on every `input`/`change` event.
- **Styling:** blue HRIS theme via CSS variables; employee avatars use deterministic name hues.

## Reconciliation engine

For each employee and each calendar day in the period (min→max punch date):

- **Rest day** (weekday in the rest-days set, default Sat/Sun): punches credit *rest-day minutes*; incomplete punches are flagged, no hours credited.
- **Workday, no row / status `absent`:** absent day + exception.
- **Status `leave`:** counted separately, no exception, no hours.
- **Punch pair present:** `worked = (out − in) − lunchOverlap`, where lunch overlap is the intersection with the unpaid lunch window (shift start +240m…+300m, capped by the lunch rule). Invalid pairs (`out ≤ in`), missing in, and missing out are exceptions with **zero hours credited** (never guessed) and the full regular cap counted as undertime for reporting.
- **Late:** `max(0, in − shiftStart − grace)`.
- **Overtime:** `max(0, worked − cap)`; regular = `min(worked, cap)`; undertime = `max(0, cap − worked)`, flagged at ≥60 minutes.
- **Duplicates:** multiple rows for one employee/day → first used, exception recorded.

Estimated pay (only when an hourly rate is known): `regular×rate + OT×rate×1.25 + rest×rate×1.30`, labelled an estimate in the UI; multipliers are policy stand-ins, not legal advice.

## Inputs

- **Sample generator:** seeded PRNG (`mulberry32(20261116)`) produces 8 employees × 10 weekdays with jittered punches plus planted cases (missing out, missing in, late 47m, absent day, 2h undertime, Saturday rest-day work), so the demo is identical on every load.
- **CSV upload:** quote-aware parser; alias-based header mapping (`employee_id|id`, `name|employee`, `date`, `time_in|in|clockin`, `time_out|out|clockout`, optional `status`, `rate`, `shift_start`, `shift_end`). Dates accepted: `YYYY-MM-DD`, `MM/DD/YYYY`. Times: 24h or 12h AM/PM. Unreadable rows are counted and reported, never silently dropped. Leave statuses: `leave/onleave/vacation/sick`.

## Outputs

- Per-employee summary: present/absent/leave days, late count+minutes, regular/OT/rest-day/undertime hours, flags, estimated pay.
- Exception list (date-localised display, ISO in CSV): missing in/out, invalid punches, late, undertime, absent, rest-day work, duplicate rows.
- Day-by-day detail per employee; CSV exports (`payroll-summary.csv`, `attendance-exceptions.csv`, downloadable sample CSV generated from the live sample state so round-trips are exact); print stylesheet for paper reports.

## Verification

Playwright end-to-end: sample computes 8 employees / 20 exceptions with all planted types present; widening grace 10→60 drops flags 20→5; summary CSV export contains expected rows; custom upload (1 employee) reconciles with OT = 1h for a 08:00–18:00 day (600 − 60 lunch − 480 cap); sample-CSV download→re-upload round-trip reproduces identical totals. Zero page errors; HTTP and mobile checks pass.

## Limitations & extension points

- In-memory only (by design — see Architecture). Extensions: biometric-device direct connectors, shift differentials/night premium, multi-week overtime thresholds, and a server-backed shared payroll workspace with audit history.
