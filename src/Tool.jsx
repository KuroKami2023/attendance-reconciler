import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock3, Download, Printer, Upload } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card.jsx';
import { Badge } from './components/ui/badge.jsx';
import BackFab from './components/BackFab.jsx';

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pad(n) { return String(n).padStart(2, '0'); }
function fmtDate(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function fmtDisp(isoStr) {
  const d = new Date(`${isoStr}T00:00:00`);
  return Number.isNaN(d) ? isoStr : d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}
function parseDateStr(s) {
  if (!s) return null;
  const str = String(s).trim();
  let m = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) { const d = new Date(+m[1], +m[2] - 1, +m[3]); return Number.isNaN(d) ? null : d; }
  m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) { const d = new Date(+m[3], +m[1] - 1, +m[2]); return Number.isNaN(d) ? null : d; }
  return null;
}
function toMin(t) { if (!t) return null; const p = String(t).split(':'); return (+p[0]) * 60 + (+p[1]); }
function toHHMM(min) {
  if (min == null) return '—';
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}
function parseTimeStr(s) {
  if (!s) return null;
  const m = String(s).trim().toUpperCase().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/);
  if (!m) return null;
  let h = +m[1]; const min = +m[2];
  if (m[3] === 'PM' && h < 12) h += 12;
  if (m[3] === 'AM' && h === 12) h = 0;
  if (h > 23 || min > 59) return null;
  return `${pad(h)}:${pad(min)}`;
}
function fmtHrs(min) { return (min / 60).toFixed(2).replace(/\.?0+$/, '') || '0'; }
function fmtMoney(n) { return `₱${n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
function hueFor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return `hsl(${h} 52% 40%)`;
}
function initials(name) {
  return String(name || '?').trim().split(/\s+/).map((w) => w.charAt(0)).join('').slice(0, 2).toUpperCase() || '?';
}
function downloadCSV(filename, rows) {
  const csv = rows.map((r) => r.map((c) => {
    const v = String(c == null ? '' : c);
    return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  }).join(',')).join('\r\n');
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
function splitCSVLine(line) {
  const out = []; let cur = ''; let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
      else cur += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur); return out;
}
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function buildSample() {
  const rand = mulberry32(20261116);
  const ri = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  const emps = [
    { id: 'E01', name: 'Juan Dela Cruz', rate: 150, shiftStart: '08:00', shiftEnd: '17:00' },
    { id: 'E02', name: 'Maria Santos', rate: 180, shiftStart: '08:00', shiftEnd: '17:00' },
    { id: 'E03', name: 'Jose Reyes', rate: 165, shiftStart: '09:00', shiftEnd: '18:00' },
    { id: 'E04', name: 'Ana Lim', rate: 140, shiftStart: '08:00', shiftEnd: '17:00' },
    { id: 'E05', name: 'Carlo Aquino', rate: 200, shiftStart: '09:00', shiftEnd: '18:00' },
    { id: 'E06', name: 'Rosa Villanueva', rate: 155, shiftStart: '08:00', shiftEnd: '17:00' },
    { id: 'E07', name: 'Mark Tan', rate: 175, shiftStart: '08:00', shiftEnd: '17:00' },
    { id: 'E08', name: 'Liza Ramos', rate: 145, shiftStart: '09:00', shiftEnd: '18:00' },
  ];
  const start = new Date(2026, 10, 16);
  const workdays = [];
  const d = new Date(start);
  let guard = 0;
  while (workdays.length < 10 && guard++ < 30) {
    if (d.getDay() >= 1 && d.getDay() <= 5) workdays.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  const tweaks = {
    '1-6': { absent: true },
    '2-2': { noOut: true },
    '3-7': { earlyOutBy: 120 },
    '4-4': { lateBy: 47 },
    '6-1': { lateBy: 22 },
    '6-4': { lateBy: 31 },
    '7-9': { noIn: true },
  };
  const employees = {}; const rows = [];
  emps.forEach((e) => { employees[e.id] = e; });
  emps.forEach((e, ei) => {
    const sMin = toMin(e.shiftStart); const eMin = toMin(e.shiftEnd);
    workdays.forEach((wd, wi) => {
      const t = tweaks[`${ei}-${wi}`] || {};
      let tin = null; let tout = null; let status = 'present';
      if (t.absent) status = 'absent';
      else {
        tin = sMin + (t.lateBy != null ? t.lateBy : (rand() > 0.88 ? ri(12, 35) : ri(-8, 8)));
        if (t.noIn) tin = null;
        tout = eMin + (rand() > 0.85 ? ri(40, 110) : ri(-10, 20));
        if (t.noOut) tout = null;
        if (t.earlyOutBy) tout = eMin - t.earlyOutBy;
        if (tin != null && tin < sMin - 15) tin = sMin - 15;
      }
      rows.push({ id: e.id, name: e.name, date: fmtDate(wd), tin: tin == null ? '' : toHHMM(tin), tout: tout == null ? '' : toHHMM(tout), status });
    });
  });
  rows.push({ id: 'E06', name: 'Rosa Villanueva', date: fmtDate(new Date(2026, 10, 21)), tin: '09:00', tout: '13:00', status: 'present' });
  return { employees, rows };
}

function normalizeHeader(h) { return String(h).trim().toLowerCase().replace(/[^a-z0-9]/g, ''); }
const ALIASES = {
  id: ['employeeid', 'id', 'empid', 'employee'],
  name: ['name', 'employeename', 'fullname'],
  date: ['date', 'day'],
  tin: ['timein', 'in', 'clockin', 'intime'],
  tout: ['timeout', 'out', 'clockout', 'outtime'],
  status: ['status', 'type'],
  rate: ['rate', 'hourlyrate', 'payrate'],
  shiftStart: ['shiftstart', 'start', 'shiftbegin'],
  shiftEnd: ['shiftend', 'end', 'shiftfinish'],
};
function parseUploadedCSV(text) {
  const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim() !== '');
  if (lines.length < 2) return { error: 'That file has no data rows under the header.' };
  const headers = splitCSVLine(lines[0]).map(normalizeHeader);
  const col = {};
  Object.keys(ALIASES).forEach((key) => {
    headers.forEach((h, i) => { if (ALIASES[key].includes(h) && col[key] === undefined) col[key] = i; });
  });
  if (col.date === undefined || (col.tin === undefined && col.tout === undefined)) {
    return { error: 'Could not find the required columns. Need at least date and time_in / time_out headers.' };
  }
  const employees = {}; const rows = []; let skipped = 0;
  for (let li = 1; li < lines.length; li++) {
    const cells = splitLineSafe(lines[li]);
    const get = (k) => (col[k] === undefined ? '' : String(cells[col[k]] || '').trim());
    const d = parseDateStr(get('date'));
    const tin = get('tin') ? parseTimeStr(get('tin')) : null;
    const tout = get('tout') ? parseTimeStr(get('tout')) : null;
    if (!d || (get('tin') && !tin) || (get('tout') && !tout)) { skipped++; continue; }
    const id = get('id') || `E${li}`;
    const name = get('name') || id;
    const emp = employees[id] || (employees[id] = { id, name, rate: null, shiftStart: '08:00', shiftEnd: '17:00' });
    emp.name = name;
    const rate = parseFloat(get('rate'));
    if (Number.isFinite(rate) && rate > 0) emp.rate = rate;
    const ss = parseTimeStr(get('shiftStart')); const se = parseTimeStr(get('shiftEnd'));
    if (ss) emp.shiftStart = ss;
    if (se) emp.shiftEnd = se;
    let status = get('status').toLowerCase();
    if (['leave', 'onleave', 'vacation', 'sick'].includes(status)) status = 'leave';
    else if (status === 'absent') status = 'absent';
    else status = 'present';
    rows.push({ id, name, date: fmtDate(d), tin: tin || '', tout: tout || '', status });
  }
  if (!rows.length) return { error: 'No readable attendance rows found. Check the date and time formats.' };
  return { employees, rows, skipped };
}
function splitLineSafe(line) { return splitCSVLine(line); }

export default function Tool() {
  const [employees, setEmployees] = useState({});
  const [rows, setRows] = useState([]);
  const [statusMsg, setStatusMsg] = useState('Loading sample data…');
  const [grace, setGrace] = useState(10);
  const [lunch, setLunch] = useState(60);
  const [capHrs, setCapHrs] = useState(8);
  const [restDays, setRestDays] = useState(new Set([0, 6]));
  const [detailId, setDetailId] = useState('');
  const fileRef = useRef(null);

  function loadSample() {
    const s = buildSample();
    setEmployees(s.employees); setRows(s.rows);
    setStatusMsg(`Sample data loaded: ${Object.keys(s.employees).length} employees, ${s.rows.length} punch rows. Exceptions are flagged below — try changing the grace minutes or a rest day and watch the report update.`);
  }
  useEffect(() => { loadSample(); }, []);

  const R = useMemo(() => ({
    grace: Number.isFinite(grace) ? Math.min(120, Math.max(0, grace)) : 10,
    lunch: Number.isFinite(lunch) ? Math.min(180, Math.max(0, lunch)) : 60,
    capMin: (Number.isFinite(capHrs) ? Math.min(16, Math.max(1, capHrs)) : 8) * 60,
    restDays,
  }), [grace, lunch, capHrs, restDays]);

  const { results, exceptions, period } = useMemo(() => {
    const byKey = {}; const dates = [];
    rows.forEach((r) => {
      const k = `${r.id}|${r.date}`;
      (byKey[k] = byKey[k] || []).push(r);
      dates.push(r.date);
    });
    const out = {}; const exc = [];
    if (!dates.length) return { results: out, exceptions: exc, period: null };
    dates.sort();
    const periodStart = parseDateStr(dates[0]); const periodEnd = parseDateStr(dates[dates.length - 1]);
    function lunchOverlap(tinMin, toutMin, emp) {
      const start = toMin(emp.shiftStart) + 240; const end = start + 60;
      return Math.min(Math.max(0, Math.min(toutMin, end) - Math.max(tinMin, start)), R.lunch);
    }
    Object.keys(employees).sort().forEach((id) => {
      const emp = employees[id];
      const sMin = toMin(emp.shiftStart);
      const acc = { emp, present: 0, absent: 0, leave: 0, lateCount: 0, lateMin: 0, regMin: 0, otMin: 0, restMin: 0, underMin: 0, flags: 0, days: [] };
      const cur = new Date(periodStart);
      while (cur <= periodEnd) {
        const ds = fmtDate(cur); const dow = cur.getDay();
        const dayRows = byKey[`${id}|${ds}`] || [];
        const row = dayRows[0] || null;
        const note = [];
        let worked = 0; let late = 0; let ot = 0;
        if (dayRows.length > 1) {
          note.push('Duplicate punch rows — first used');
          exc.push({ date: ds, name: emp.name, type: 'Duplicate rows', detail: `${dayRows.length} rows for this date; only the first was used.` });
        }
        if (R.restDays.has(dow)) {
          if (row && row.tin && row.tout) {
            const tinM = toMin(parseTimeStr(row.tin) || row.tin); const toutM = toMin(parseTimeStr(row.tout) || row.tout);
            worked = Math.max(0, toutM - tinM - lunchOverlap(tinM, toutM, emp));
            if (toutM <= tinM) { worked = 0; note.push('Out is not after in'); }
            acc.restMin += worked;
            note.push('Worked on rest day');
            exc.push({ date: ds, name: emp.name, type: 'Rest-day work', detail: `${toHHMM(tinM)}–${toHHMM(toutM)} (${fmtHrs(worked)} hrs).` });
          } else if (row) {
            note.push('Incomplete rest-day punch');
            exc.push({ date: ds, name: emp.name, type: 'Rest-day work', detail: 'Punch recorded but incomplete; no hours credited.' });
          }
        } else if (!row || row.status === 'absent') {
          acc.absent++;
          note.push('Absent — no punches');
          exc.push({ date: ds, name: emp.name, type: 'Absent', detail: 'Scheduled workday with no attendance record.' });
        } else if (row.status === 'leave') {
          acc.leave++;
          note.push('On leave');
        } else {
          const tinMin = row.tin ? toMin(parseTimeStr(row.tin) || row.tin) : null;
          const toutMin = row.tout ? toMin(parseTimeStr(row.tout) || row.tout) : null;
          if (tinMin == null) {
            note.push('Missing time-in');
            exc.push({ date: ds, name: emp.name, type: 'Missing time-in', detail: `Only time-out (${row.tout || '—'}) recorded; no hours credited.` });
            acc.underMin += R.capMin;
          } else if (toutMin == null) {
            note.push('Missing time-out');
            exc.push({ date: ds, name: emp.name, type: 'Missing time-out', detail: `Time-in ${row.tin} recorded, no time-out; no hours credited.` });
            acc.underMin += R.capMin;
          } else if (toutMin <= tinMin) {
            note.push('Out is not after in');
            exc.push({ date: ds, name: emp.name, type: 'Invalid punches', detail: `${row.tin}–${row.tout} does not form a valid shift.` });
            acc.underMin += R.capMin;
          } else {
            worked = Math.max(0, toutMin - tinMin - lunchOverlap(tinMin, toutMin, emp));
            late = Math.max(0, tinMin - sMin - R.grace);
            ot = Math.max(0, worked - R.capMin);
            const reg = Math.min(worked, R.capMin);
            const under = Math.max(0, R.capMin - worked);
            acc.regMin += reg; acc.otMin += ot; acc.underMin += under;
            if (late > 0) {
              acc.lateCount++; acc.lateMin += late;
              note.push(`Late ${late} min`);
              exc.push({ date: ds, name: emp.name, type: 'Late', detail: `In at ${row.tin}, shift starts ${emp.shiftStart} (${R.grace} min grace) — ${late} min late.` });
            }
            if (under >= 60) {
              note.push(`Undertime ${fmtHrs(under)} hrs`);
              exc.push({ date: ds, name: emp.name, type: 'Undertime', detail: `Worked ${fmtHrs(worked)} of ${fmtHrs(R.capMin)} regular hours.` });
            }
            if (ot > 0) note.push(`OT ${fmtHrs(ot)} hrs`);
          }
          acc.present++;
        }
        acc.days.push({ date: ds, dow, tin: row ? (row.tin || '—') : '—', tout: row ? (row.tout || '—') : '—', worked, late, ot, note: note.join(' · ') });
        cur.setDate(cur.getDate() + 1);
      }
      acc.flags = exc.filter((x) => x.name === emp.name).length;
      acc.pay = emp.rate ? (acc.regMin / 60) * emp.rate + (acc.otMin / 60) * emp.rate * 1.25 + (acc.restMin / 60) * emp.rate * 1.3 : null;
      acc.rate = emp.rate;
      out[id] = acc;
    });
    exc.sort((a, b) => (a.date < b.date ? -1 : a.name.localeCompare(b.name)));
    return { results: out, exceptions: exc, period: [periodStart, periodEnd] };
  }, [employees, rows, R]);

  const ids = Object.keys(results);
  const totOT = ids.reduce((a, id) => a + results[id].otMin, 0);
  const totAbsent = ids.reduce((a, id) => a + results[id].absent, 0);
  const effectiveDetailId = results[detailId] ? detailId : (ids[0] || '');
  const detailAcc = results[effectiveDetailId] || null;

  const inputCls = 'rounded-lg border border-line bg-surface px-3 py-2.5 text-[15px] text-ink w-full';
  const numCls = 'w-[110px] rounded-lg border border-line bg-surface px-3 py-2.5 font-bold text-ink';

  function sampleRowsCSV() {
    return [['employee_id', 'name', 'date', 'time_in', 'time_out', 'status', 'rate', 'shift_start', 'shift_end']]
      .concat(rows.map((r) => {
        const e = employees[r.id] || {};
        return [r.id, r.name, r.date, r.tin, r.tout, r.status, e.rate || '', e.shiftStart || '', e.shiftEnd || ''];
      }));
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-4 bg-brand px-[var(--gutter)] py-3.5 text-white">
        <span className="inline-flex items-center gap-2.5 font-display text-[1.05rem] font-extrabold tracking-tight">
          <span className="grid size-9 place-items-center rounded-lg bg-white/15 text-white" aria-hidden="true"><Clock3 className="size-5" /></span>
          Payroll Reconciler
        </span>
        <span className="text-[13px] font-bold text-blue-100">Live demo · Sample data</span>
      </header>

      <main className="mx-auto w-full max-w-[1220px] px-[var(--gutter)] pb-16">
        <p className="mt-6 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand">HR &amp; Payroll</p>
        <h1 className="mt-2 font-display text-[clamp(1.55rem,3vw,2.15rem)] font-extrabold leading-[1.08] tracking-tight">Attendance &amp; Payroll Reconciler</h1>
        <p className="mt-2.5 max-w-[64ch] text-muted">Drop in attendance punches from a biometric device or Excel export. It checks every day against schedules, flags missing punches, late arrivals, undertime and rest-day work, and hands payroll a summary it can verify line by line.</p>

        <div id="tool" className="mt-7 grid scroll-mt-5 gap-5 lg:grid-cols-[1.2fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>1 · Load the punches</CardTitle>
              <p className="text-[13.5px] text-muted">
                Start with the built-in sample (8 employees, two weeks, planted exceptions), or upload your own CSV with columns{' '}
                <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">employee_id, name, date, time_in, time_out</code>. Optional:{' '}
                <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">status</code> (present / leave / absent),{' '}
                <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">rate</code>,{' '}
                <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">shift_start</code>,{' '}
                <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">shift_end</code>. Dates:{' '}
                <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">YYYY-MM-DD</code> or{' '}
                <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">MM/DD/YYYY</code>. Times:{' '}
                <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">HH:MM</code> or{' '}
                <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">h:mm AM/PM</code>.
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="outline" onClick={loadSample}>Load sample data</Button>
                <Button onClick={() => fileRef.current && fileRef.current.click()}><Upload aria-hidden="true" /> Upload attendance CSV</Button>
                <input ref={fileRef} id="csv-input" type="file" accept=".csv,text/csv" className="sr-only" aria-label="Upload attendance CSV"
                  onChange={(e) => {
                    const file = e.target.files && e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const parsed = parseUploadedCSV(String(reader.result || ''));
                      if (parsed.error) { setStatusMsg(`Could not read that file. ${parsed.error}`); return; }
                      setEmployees(parsed.employees); setRows(parsed.rows);
                      setStatusMsg(`Loaded ${file.name}: ${parsed.rows.length} rows, ${Object.keys(parsed.employees).length} employees${parsed.skipped ? ` (${parsed.skipped} unreadable rows skipped)` : ''}.`);
                    };
                    reader.onerror = () => setStatusMsg('Could not read that file. Try again with a plain .csv export.');
                    reader.readAsText(file);
                    e.target.value = '';
                  }} />
                <Button variant="outline" onClick={() => { if (!rows.length) loadSample(); downloadCSV('sample-attendance.csv', sampleRowsCSV()); setStatusMsg('Downloaded sample-attendance.csv — upload it back to see the same report from file input.'); }}>
                  <Download aria-hidden="true" /> Download sample CSV
                </Button>
              </div>
              <p className="mt-3.5 text-sm font-semibold text-muted" role="status" aria-live="polite">{statusMsg}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2 · Set the rules</CardTitle>
              <p className="text-[13.5px] text-muted">Results recompute immediately when a rule changes.</p>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted" htmlFor="rule-grace">Late grace (min)
                  <input id="rule-grace" type="number" min="0" max="120" step="5" value={grace} onChange={(e) => setGrace(Number(e.target.value))} className={numCls} />
                </label>
                <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted" htmlFor="rule-lunch">Unpaid lunch (min)
                  <input id="rule-lunch" type="number" min="0" max="180" step="15" value={lunch} onChange={(e) => setLunch(Number(e.target.value))} className={numCls} />
                </label>
                <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted" htmlFor="rule-cap">Regular cap (hrs/day)
                  <input id="rule-cap" type="number" min="1" max="16" step="0.5" value={capHrs} onChange={(e) => setCapHrs(Number(e.target.value))} className={numCls} />
                </label>
              </div>
              <div className="mt-4 grid gap-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted" id="rest-label">Rest days</span>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5" role="group" aria-labelledby="rest-label">
                  {[['1', 'Mon'], ['2', 'Tue'], ['3', 'Wed'], ['4', 'Thu'], ['5', 'Fri'], ['6', 'Sat'], ['0', 'Sun']].map(([v, label]) => (
                    <label key={v} className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
                      <input type="checkbox" className="rest-day size-[18px] accent-brand" value={v} checked={restDays.has(Number(v))}
                        onChange={(e) => setRestDays((prev) => { const next = new Set(prev); if (e.target.checked) next.add(Number(v)); else next.delete(Number(v)); return next; })} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
              <p className="mt-3.5 text-[13.5px] text-muted">Overtime estimates use ×1.25 and rest-day work ×1.30. For payroll checking only — confirm multipliers against your policy or labor rules.</p>
            </CardContent>
          </Card>
        </div>

        <section className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4" aria-label="Payroll period totals">
          {[
            ['kpi-employees', ids.length || '–', 'Employees reconciled'],
            ['kpi-exceptions', ids.length ? String(exceptions.length) : '–', 'Exceptions to review'],
            ['kpi-ot', ids.length ? `${fmtHrs(totOT)}h` : '–', 'Overtime hours (total)'],
            ['kpi-absent', ids.length ? totAbsent : '–', 'Absent days (total)'],
          ].map(([id, val, label]) => (
            <div key={id} className="rounded-xl border border-line border-t-[3px] border-t-brand bg-surface p-4">
              <p id={id} className="font-display text-[clamp(1.35rem,2.6vw,1.95rem)] font-extrabold leading-tight tabular-nums">{val}</p>
              <p className="mt-1.5 text-[12.5px] text-muted">{label}</p>
            </div>
          ))}
        </section>

        <section className="mt-9" aria-labelledby="summary-title">
          <div className="flex flex-wrap items-end justify-between gap-3.5">
            <div>
              <h2 id="summary-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">Payroll-ready summary</h2>
              <p className="mt-1.5 text-sm text-muted">
                {period ? `Period: ${period[0].toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })} – ${period[1].toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}. One row per employee.` : 'One row per employee for the uploaded period.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="outline" size="sm" disabled={!ids.length} onClick={() => {
                const out = [['employee_id', 'employee', 'shift', 'present_days', 'absent_days', 'leave_days', 'late_count', 'late_minutes', 'regular_hours', 'overtime_hours', 'rest_day_hours', 'undertime_hours', 'hourly_rate_php', 'estimated_pay_php', 'exceptions']];
                ids.slice().sort().forEach((id) => {
                  const r = results[id];
                  out.push([id, r.emp.name, `${r.emp.shiftStart}-${r.emp.shiftEnd}`, r.present, r.absent, r.leave, r.lateCount, r.lateMin, fmtHrs(r.regMin), fmtHrs(r.otMin), fmtHrs(r.restMin), fmtHrs(r.underMin), r.rate || '', r.pay == null ? '' : r.pay.toFixed(2), r.flags]);
                });
                downloadCSV('payroll-summary.csv', out);
              }}>Download summary CSV</Button>
              <Button variant="outline" size="sm" disabled={!ids.length} onClick={() => downloadCSV('attendance-exceptions.csv', [['date', 'employee', 'exception', 'detail']].concat(exceptions.map((x) => [x.date, x.name, x.type, x.detail])))}>Download exceptions CSV</Button>
              <Button size="sm" onClick={() => window.print()}><Printer aria-hidden="true" /> Print report</Button>
            </div>
          </div>
          <div className="mt-4 overflow-auto rounded-xl border border-line bg-surface shadow-sm">
            <table className="w-full min-w-[760px] border-collapse text-sm tabular-nums">
              <thead><tr className="bg-thead text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-3.5 py-2.5 font-extrabold">Employee</th><th className="px-3.5 py-2.5 text-right font-extrabold">Present</th><th className="px-3.5 py-2.5 text-right font-extrabold">Absent</th><th className="px-3.5 py-2.5 text-right font-extrabold">Late</th><th className="px-3.5 py-2.5 text-right font-extrabold">Regular hrs</th><th className="px-3.5 py-2.5 text-right font-extrabold">OT hrs</th><th className="px-3.5 py-2.5 text-right font-extrabold">Rest-day hrs</th><th className="px-3.5 py-2.5 text-right font-extrabold">Undertime hrs</th><th className="px-3.5 py-2.5 text-right font-extrabold">Est. pay (₱)</th><th className="px-3.5 py-2.5 text-right font-extrabold">Flags</th>
              </tr></thead>
              <tbody id="summary-body">
                {ids.length ? ids.map((id) => {
                  const r = results[id];
                  return (
                    <tr key={id} className="border-t border-line hover:bg-black/[0.035]">
                      <td className="px-3.5 py-2.5">
                        <span className="flex items-center gap-2.5">
                          <span className="grid size-[34px] flex-none place-items-center rounded-full text-xs font-extrabold text-white" style={{ background: hueFor(r.emp.name) }} aria-hidden="true">{initials(r.emp.name)}</span>
                          <span><b>{r.emp.name}</b><br /><span className="text-xs text-muted">{id} · {r.emp.shiftStart}–{r.emp.shiftEnd}{r.rate ? ` · ₱${r.rate}/hr` : ''}</span></span>
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-right">{r.present}</td>
                      <td className="px-3.5 py-2.5 text-right">{r.absent}{r.leave ? <><br /><span className="text-xs text-muted">leave {r.leave}</span></> : ''}</td>
                      <td className="px-3.5 py-2.5 text-right">{r.lateCount ? `${r.lateCount} (${r.lateMin}m)` : '0'}</td>
                      <td className="px-3.5 py-2.5 text-right">{fmtHrs(r.regMin)}</td>
                      <td className="px-3.5 py-2.5 text-right">{fmtHrs(r.otMin)}</td>
                      <td className="px-3.5 py-2.5 text-right">{fmtHrs(r.restMin)}</td>
                      <td className="px-3.5 py-2.5 text-right">{fmtHrs(r.underMin)}</td>
                      <td className="px-3.5 py-2.5 text-right">{r.pay == null ? '—' : fmtMoney(r.pay)}</td>
                      <td className="px-3.5 py-2.5 text-right">{r.flags ? <Badge tone="hot">{r.flags} flags</Badge> : <Badge tone="soft">Clean</Badge>}</td>
                    </tr>
                  );
                }) : <tr><td colSpan={10} className="px-4 py-7 text-center text-muted">No data yet — load the sample or upload a CSV.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-9" aria-labelledby="exceptions-title">
          <h2 id="exceptions-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">Exceptions to review</h2>
          <p className="mt-1.5 max-w-[62ch] text-sm text-muted">Everything that needs a human decision before payroll runs: missing punches, late arrivals, undertime, and work on rest days.</p>
          <div className="mt-4 overflow-auto rounded-xl border border-line bg-surface shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-sm tabular-nums">
              <thead><tr className="bg-thead text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-3.5 py-2.5 font-extrabold">Date</th><th className="px-3.5 py-2.5 font-extrabold">Employee</th><th className="px-3.5 py-2.5 font-extrabold">Exception</th><th className="px-3.5 py-2.5 font-extrabold">Detail</th>
              </tr></thead>
              <tbody id="exceptions-body">
                {exceptions.length ? exceptions.map((x, i) => (
                  <tr key={i} className="border-t border-line hover:bg-black/[0.035]">
                    <td className="px-3.5 py-2.5">{fmtDisp(x.date)}</td><td className="px-3.5 py-2.5"><b>{x.name}</b></td><td className="px-3.5 py-2.5">{x.type}</td><td className="px-3.5 py-2.5">{x.detail}</td>
                  </tr>
                )) : <tr><td colSpan={4} className="px-4 py-7 text-center text-muted">No exceptions.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-9" aria-labelledby="detail-title">
          <div className="flex flex-wrap items-end justify-between gap-3.5">
            <div>
              <h2 id="detail-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">Day-by-day detail</h2>
              <p className="mt-1.5 text-sm text-muted">Pick an employee to see every day the rules produced, including clean days.</p>
            </div>
            <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted" htmlFor="detail-employee">Employee
              <select id="detail-employee" value={effectiveDetailId} onChange={(e) => setDetailId(e.target.value)} className="rounded-full border border-line bg-surface px-3.5 py-2.5 text-sm font-bold normal-case tracking-normal text-ink">
                {ids.map((id) => <option key={id} value={id}>{results[id].emp.name}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-4 overflow-auto rounded-xl border border-line bg-surface shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-sm tabular-nums">
              <thead><tr className="bg-thead text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-3.5 py-2.5 font-extrabold">Date</th><th className="px-3.5 py-2.5 font-extrabold">Day</th><th className="px-3.5 py-2.5 font-extrabold">Time in</th><th className="px-3.5 py-2.5 font-extrabold">Time out</th><th className="px-3.5 py-2.5 text-right font-extrabold">Worked</th><th className="px-3.5 py-2.5 text-right font-extrabold">Late</th><th className="px-3.5 py-2.5 text-right font-extrabold">OT</th><th className="px-3.5 py-2.5 font-extrabold">Note</th>
              </tr></thead>
              <tbody id="detail-body">
                {detailAcc ? detailAcc.days.map((d) => (
                  <tr key={d.date} className="border-t border-line hover:bg-black/[0.035]">
                    <td className="px-3.5 py-2.5">{fmtDisp(d.date)}</td><td className="px-3.5 py-2.5">{DAY_NAMES[d.dow]}</td>
                    <td className="px-3.5 py-2.5">{d.tin}</td><td className="px-3.5 py-2.5">{d.tout}</td>
                    <td className="px-3.5 py-2.5 text-right">{d.worked ? `${fmtHrs(d.worked)}h` : '—'}</td>
                    <td className="px-3.5 py-2.5 text-right">{d.late ? `${d.late}m` : '—'}</td>
                    <td className="px-3.5 py-2.5 text-right">{d.ot ? `${fmtHrs(d.ot)}h` : '—'}</td>
                    <td className="px-3.5 py-2.5">{d.note || '—'}</td>
                  </tr>
                )) : <tr><td colSpan={8} className="px-4 py-7 text-center text-muted">Load data to see the daily breakdown.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="mt-12 border-t border-line pt-8 pb-12 text-[13px] text-muted">
          <p>Sample employees and punches are fictional, generated in your browser. Uploaded CSVs are processed locally on this page — nothing leaves your device. Built by Gerome Blanco · Software &amp; Automation Engineer.</p>
        </footer>
      </main>
      <BackFab />
    </div>
  );
}
