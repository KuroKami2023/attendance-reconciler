# Attendance & Payroll Reconciler — Technical Documentation

## Purpose

A browser-local reconciliation engine for employee attendance: punches + schedules + rules in, payroll-ready hours and an exception report out. It exists to make pay-run disputes traceable — every computed minute is attributable to a day, a punch pair, and a rule.

## Architecture

- **Stack:** Vite + React 19 + React Router 7 (HashRouter) + Tailwind CSS v4, Lucide icons, and shadcn-style UI primitives (`src/components/ui/`).
- **Routes:** `#/` landing page (`src/Landing.jsx`); `#/app` the tool (`src/Tool.jsx`); `#/docs` documentation viewer (renders `public/docs/*.md` via marked).
- **State:** in-memory React state (`employees`, `rows`, rules). The reconciliation engine is a pure `useMemo` derivation — rules are state, results are derived, nothing persists (deliberate: punch files are sensitive and never retained).
- **Build:** `npm install && npm run build` → `dist/` (committed in this repo so the portfolio's static deployment serves the built app with no server build step).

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

Exercised with Playwright (Chromium) against the production build served over HTTP: landing renders, CTA routes to the app, and the core user journeys pass end-to-end (see the repository history / portfolio verification notes). Zero page errors; mobile-width overflow checks pass.

## Limitations & extension points

- In-memory only (by design — see Architecture). Extensions: biometric-device direct connectors, shift differentials/night premium, multi-week overtime thresholds, and a server-backed shared payroll workspace with audit history.
