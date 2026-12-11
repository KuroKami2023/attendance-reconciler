# CrewTime — Attendance & Payroll Reconciler

Checks every punch against schedules and leave rules, flags the exceptions payroll actually argues about (missing punches, late arrivals, undertime, rest-day work), and exports a payroll-ready summary with day-by-day detail.

- **Landing page:** [`landing.html`](landing.html)
- **App:** [`index.html`](index.html)
- **Non-technical user guide:** [`docs/USER-GUIDE.md`](docs/USER-GUIDE.md)
- **Technical documentation:** [`docs/TECHNICAL.md`](docs/TECHNICAL.md)

## Quick start

1. Open `index.html` — the two-week sample (8 employees, planted exceptions) computes on load.
2. Adjust rules: late grace, unpaid lunch, regular cap, rest days. Everything recomputes instantly.
3. Review the payroll summary and exception list; pick an employee for day-by-day detail.
4. Export the summary CSV, exceptions CSV, or print the report — or upload your own punches CSV (`employee_id, name, date, time_in, time_out`).
