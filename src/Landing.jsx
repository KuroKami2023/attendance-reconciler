import { ArrowRight, CalendarDays, Clock3, Copy, Download, FileSpreadsheet, Lock, TriangleAlert, Zap } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import BackFab from './components/BackFab.jsx';

function go() { window.location.hash = '#/app'; }
const CHIP_ICONS = [TriangleAlert, Clock3, Zap, CalendarDays, Copy, FileSpreadsheet];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-40 bg-brand shadow-lg shadow-[#12294d]/25" aria-label="Product">
        <div className="mx-auto flex w-full max-w-[1180px] items-center gap-6 px-[var(--gutter)] py-3.5">
          <a href="#/" className="inline-flex items-center gap-2.5 font-display text-[1.08rem] font-extrabold tracking-tight text-white">
            <span className="grid size-[34px] place-items-center rounded-lg bg-white/15 text-white" aria-hidden="true"><Clock3 className="size-[19px]" /></span>Payroll Reconciler
          </a>
          <div className="ml-auto hidden items-center gap-6 text-sm font-semibold text-blue-100 sm:flex">
            <a className="hover:text-white" href="#/docs">Docs</a><a className="hover:text-white" href="#features">Features</a>
            <a className="hover:text-white" href="#how">How it works</a>
            <a className="hover:text-white" href="#problems">The problem</a>
          </div>
          <Button variant="white" className="ml-auto sm:ml-0" onClick={go}>Reconcile payroll</Button>
        </div>
      </nav>

      <header className="bg-gradient-to-b from-brand via-accent to-bg pb-0 pt-14 text-center text-blue-100">
        <div className="mx-auto w-full max-w-[1180px] px-[var(--gutter)]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#9dc0ff]">Attendance &amp; payroll reconciliation</p>
          <h1 className="mx-auto mt-4 max-w-[22ch] font-display text-[clamp(2.1rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight text-white">Payroll you can defend, line by line.</h1>
          <p className="mx-auto mt-[18px] max-w-[56ch] text-[#cfe0fb]">Check every punch against schedules and leave rules, flag the exceptions payroll actually argues about, and export a summary you can verify day by day.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button variant="white" size="lg" onClick={go}>Load the sample payroll</Button>
            <a href="#how" className="inline-flex h-12 items-center rounded-lg border border-white/40 px-6 text-[15px] font-bold text-white hover:bg-white/10">See how it works</a>
          </div>
            <dl className="mt-9 flex flex-wrap justify-center gap-x-9 gap-y-3" aria-label="Sample payroll at a glance">
              <div><dd className="font-display text-xl font-extrabold text-white">8 employees</dd><dd className="text-xs font-semibold text-[#9db8dd]">two-week sample period</dd></div>
              <div><dd className="font-display text-xl font-extrabold text-white">20 exceptions</dd><dd className="text-xs font-semibold text-[#9db8dd]">flagged for review</dd></div>
              <div><dd className="font-display text-xl font-extrabold text-white">16.18 hrs</dd><dd className="text-xs font-semibold text-[#9db8dd]">overtime traced by day</dd></div>
              <div><dd className="font-display text-xl font-extrabold text-white">0 uploads</dd><dd className="text-xs font-semibold text-[#9db8dd]">punches stay on your device</dd></div>
            </dl>
          <p className="mt-8 flex flex-wrap justify-center gap-2.5" aria-label="Exception types this tool flags">
            {['Missing time-out', 'Late arrivals', 'Overtime', 'Rest-day work', 'Undertime', 'Duplicate rows'].map((label, i) => {
              const Icon = CHIP_ICONS[i];
              return <span key={label} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[13px] font-bold text-[#12294d]"><Icon className="size-4 text-brand" aria-hidden="true" />{label}</span>;
            })}
          </p>
          <div className="mt-10 overflow-hidden rounded-t-2xl border border-line border-b-0 bg-white text-left shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-line bg-[#e9eff8] px-4 py-2.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-[#e4572e]" /><span className="size-2.5 rounded-full bg-[#e8b93e]" /><span className="size-2.5 rounded-full bg-[#3aa655]" />
              <span className="ml-2.5 rounded-md border border-line bg-white px-3 py-0.5 text-xs font-semibold text-muted">attendance reconciler</span>
            </div>
            <img src="assets/attendance-tool.webp" width="1280" height="800" alt="Attendance app: load punches, set rules, and payroll totals from the sample period" className="block h-auto w-full" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1180px] px-[var(--gutter)]">
        <section id="problems" className="scroll-mt-20 pt-[72px]">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-[#12294d]">Payroll disputes start with missing punches</h2>
          <p className="mt-2.5 max-w-[58ch] text-muted">Every pay run, the same questions surface — and the answers are buried in raw punch exports.</p>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              [<TriangleAlert key="i" />, 'The missing time-out guess', 'An employee forgot to clock out. Payroll guesses the hours — and the employee disputes the guess.'],
              [<Zap key="i" />, 'Overtime nobody can trace', 'OT hours appear on the payslip with no day-by-day breakdown behind them. “Trust us” is not an audit trail.'],
              [<Clock3 key="i" />, 'Late, or just traffic?', 'Without a grace rule applied consistently, the same 12 minutes is deducted for one person and ignored for another.'],
            ].map(([icon, h, p]) => (
              <article key={h} className="rounded-2xl border border-line bg-surface p-6">
                <span className="mb-3.5 grid size-10 place-items-center rounded-[10px] bg-[#e7eefc] text-brand" aria-hidden="true">{icon}</span>
                <h3 className="font-display text-base font-extrabold text-[#12294d]">{h}</h3>
                <p className="mt-1.5 text-sm text-muted">{p}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="scroll-mt-20 pt-[72px]">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-[#12294d]">From punch export to defensible payroll</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              ['STEP 01', 'Load the punches', 'Start with the two-week sample (8 employees, exceptions planted), or upload your biometric/Excel CSV — the columns are mapped for you.'],
              ['STEP 02', 'Set the rules', 'Late grace, unpaid lunch, regular-hours cap, rest days. Every result recomputes instantly when a rule changes.'],
              ['STEP 03', 'Review, then export', 'Clear the exception list, check any employee day by day, and download the payroll summary and exceptions as CSVs.'],
            ].map(([no, h, p]) => (
              <article key={h} className="rounded-2xl border border-line border-t-[3px] border-t-brand bg-surface p-6">
                <p className="font-display text-xs font-extrabold tracking-[0.14em] text-brand">{no}</p>
                <h3 className="mt-2 font-display text-base font-extrabold text-[#12294d]">{h}</h3>
                <p className="mt-1.5 text-sm text-muted">{p}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-20 pt-[72px]">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-[#12294d]">Rules payroll can actually argue with</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [<Download key="i" />, 'Flexible CSV import', 'employee_id, name, date, time_in, time_out — plus optional status, rate and shift columns. ISO or MM/DD/YYYY dates, AM/PM times.'],
              [<Clock3 key="i" />, 'Your rules, applied evenly', 'Grace minutes, lunch deduction, daily regular cap and rest days — the same math for every employee, every run.'],
              [<TriangleAlert key="i" />, 'Exception report', 'Missing in/out, late, undertime, absent, rest-day work and duplicate rows — each with the day and the detail.'],
              [<CalendarDays key="i" />, 'Day-by-day detail', 'Select any employee to see every day the rules produced — worked, late and OT per day.'],
              [<Download key="i" />, 'Exports payroll can use', 'Summary and exceptions CSVs, plus a printable report. Pay figures are labelled estimates with the multipliers shown.'],
              [<Lock key="i" />, 'Private by design', 'Punch files are processed locally in your browser — employee data never leaves the device.'],
            ].map(([icon, h, p]) => (
              <article key={h} className="flex gap-3.5 rounded-2xl border border-line bg-surface p-5">
                <span className="grid size-[38px] flex-none place-items-center rounded-[10px] bg-[#e7eefc] text-brand" aria-hidden="true">{icon}</span>
                <div><h3 className="text-[0.98rem] font-extrabold text-[#12294d]">{h}</h3><p className="mt-1 text-[13.5px] text-muted">{p}</p></div>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-[72px] grid items-center gap-6 rounded-3xl bg-[#12294d] p-[clamp(28px,5vw,52px)] text-[#dbeafe] lg:grid-cols-[1.4fr_auto]">
          <div>
            <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-white">Reconcile this pay period before Friday</h2>
            <p className="mt-2 max-w-[48ch] text-[#9db8dd]">The sample holds 20 exceptions across 8 employees — including a missing time-out, a rest-day shift and an unexplained absence. Find them all.</p>
          </div>
          <Button variant="white" size="lg" onClick={go}>Load the sample payroll <ArrowRight aria-hidden="true" /></Button>
        </div>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-line pb-14 pt-11 text-[13px] text-muted">
          <span>Attendance &amp; Payroll Reconciler — demo build, fictional sample employees.</span>
        </footer>
      </main>
      <BackFab />
    </div>
  );
}
