'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';

type Employee = { id: string; name: string; rate: number; bonus: number; email?: string; }
type Shift = { in: string; out: string; leave?: boolean; overtimeApproved?: boolean; }
type Attendance = Record<string, Record<string, Record<string, Shift>>>;
type ReferenceImage = { id: string; name: string; url: string; month: string };

const initialEmployees: Employee[] = [
  { id: 'jathusan', name: 'T. Jathusan', email: 'jathusan@example.com', rate: 0, bonus: 0 },
  { id: 'kokulan', name: 'R. Kokulan', email: 'kokulan@example.com', rate: 0, bonus: 0 },
  { id: 'kapilan', name: 'Kapilan', email: 'kapilan@example.com', rate: 0, bonus: 0 },
  { id: 'vitthushan', name: 'Vitthushan', email: 'vitthushan@example.com', rate: 0, bonus: 0 },
  { id: 'chathurya', name: 'Chathurya', email: 'chathurya@example.com', rate: 0, bonus: 0 },
  { id: 'sandamini', name: 'Sandamini', email: 'sandamini@example.com', rate: 0, bonus: 0 },
];
// Legible time entries transcribed from the supplied December attendance photos.
// Crossed-out cells are stored as leave; incomplete or unclear time pairs remain empty.
const photoAttendance: Attendance = { '2026-12': {
  jathusan: {
    '2026-12-01': { in: '09:08', out: '14:50' }, '2026-12-02': { in: '09:00', out: '15:59' },
    '2026-12-04': { in: '', out: '', leave: true },
    '2026-12-05': { in: '14:00', out: '23:00' }, '2026-12-06': { in: '09:00', out: '18:00' },
    '2026-12-07': { in: '15:00', out: '22:00' }, '2026-12-08': { in: '09:00', out: '16:00' },
    '2026-12-09': { in: '09:00', out: '16:00' }, '2026-12-10': { in: '10:00', out: '18:00' },
    '2026-12-11': { in: '18:00', out: '20:00' }, '2026-12-12': { in: '14:00', out: '23:00' },
    '2026-12-13': { in: '14:30', out: '23:00' }, '2026-12-14': { in: '14:03', out: '22:40' },
    '2026-12-16': { in: '09:00', out: '18:00' }, '2026-12-17': { in: '15:00', out: '22:00' },
    '2026-12-18': { in: '09:12', out: '18:00' }, '2026-12-19': { in: '09:07', out: '17:00' },
    '2026-12-21': { in: '09:10', out: '18:00' }, '2026-12-23': { in: '09:00', out: '17:10' },
    '2026-12-24': { in: '09:01', out: '17:20' }, '2026-12-25': { in: '15:00', out: '19:00' },
    '2026-12-26': { in: '14:00', out: '22:30' }, '2026-12-27': { in: '09:00', out: '16:00' },
    '2026-12-28': { in: '09:00', out: '17:00' }, '2026-12-30': { in: '09:00', out: '17:02' },
    '2026-12-15': { in: '', out: '', leave: true }, '2026-12-22': { in: '', out: '', leave: true },
    '2026-12-29': { in: '', out: '', leave: true }, '2026-12-31': { in: '09:00', out: '16:00' },
  },
  kokulan: {
    '2026-12-01': { in: '15:00', out: '23:00' }, '2026-12-03': { in: '18:00', out: '23:00' },
    '2026-12-04': { in: '08:30', out: '18:00' }, '2026-12-06': { in: '14:00', out: '22:40' },
    '2026-12-07': { in: '14:00', out: '23:00' }, '2026-12-08': { in: '14:00', out: '22:00' },
    '2026-12-09': { in: '14:00', out: '22:00' }, '2026-12-10': { in: '14:30', out: '23:00' },
    '2026-12-11': { in: '14:00', out: '23:00' }, '2026-12-14': { in: '08:30', out: '18:00' },
    '2026-12-15': { in: '08:30', out: '16:00' }, '2026-12-19': { in: '14:30', out: '22:50' },
    '2026-12-20': { in: '14:00', out: '22:50' }, '2026-12-21': { in: '14:00', out: '22:45' },
    '2026-12-22': { in: '14:00', out: '18:00' }, '2026-12-24': { in: '09:00', out: '18:00' },
    '2026-12-25': { in: '09:00', out: '23:00' }, '2026-12-26': { in: '09:00', out: '18:00' },
    '2026-12-16': { in: '', out: '', leave: true }, '2026-12-17': { in: '', out: '', leave: true },
    '2026-12-18': { in: '', out: '', leave: true }, '2026-12-23': { in: '', out: '', leave: true },
    '2026-12-27': { in: '14:00', out: '23:00' }, '2026-12-28': { in: '14:00', out: '23:00' },
    '2026-12-29': { in: '09:00', out: '18:00' }, '2026-12-31': { in: '14:00', out: '23:00' },
  },
  kapilan: {
    '2026-12-01': { in: '', out: '', leave: true }, '2026-12-08': { in: '', out: '', leave: true },
    '2026-12-09': { in: '', out: '', leave: true }, '2026-12-26': { in: '', out: '', leave: true },
    '2026-12-02': { in: '14:00', out: '23:00' }, '2026-12-04': { in: '14:00', out: '22:00' },
    '2026-12-06': { in: '14:00', out: '23:00' }, '2026-12-15': { in: '14:00', out: '23:00' },
    '2026-12-16': { in: '14:00', out: '01:00' }, '2026-12-18': { in: '14:45', out: '23:00' },
    '2026-12-20': { in: '09:00', out: '18:00' }, '2026-12-21': { in: '16:00', out: '23:00' },
    '2026-12-22': { in: '15:15', out: '23:00' }, '2026-12-24': { in: '19:00', out: '23:00' },
    '2026-12-27': { in: '09:00', out: '18:00' }, '2026-12-28': { in: '08:45', out: '23:00' },
    '2026-12-29': { in: '14:00', out: '23:00' }, '2026-12-30': { in: '14:00', out: '23:00' },
  },
  vitthushan: {
    '2026-12-14': { in: '', out: '', leave: true }, '2026-12-27': { in: '', out: '', leave: true },
    '2026-12-01': { in: '08:45', out: '18:00' }, '2026-12-02': { in: '09:00', out: '21:00' },
    '2026-12-03': { in: '09:00', out: '18:00' }, '2026-12-04': { in: '14:00', out: '23:00' },
    '2026-12-05': { in: '09:00', out: '16:00' }, '2026-12-06': { in: '09:00', out: '16:00' },
    '2026-12-07': { in: '09:00', out: '18:00' }, '2026-12-08': { in: '14:00', out: '23:00' },
    '2026-12-09': { in: '14:00', out: '23:00' }, '2026-12-10': { in: '09:00', out: '18:00' },
    '2026-12-11': { in: '09:00', out: '18:00' },
    '2026-12-15': { in: '08:45', out: '23:00' }, '2026-12-16': { in: '14:00', out: '23:00' },
    '2026-12-17': { in: '08:40', out: '20:00' }, '2026-12-18': { in: '09:00', out: '19:00' },
    '2026-12-19': { in: '09:00', out: '18:00' }, '2026-12-20': { in: '09:00', out: '18:00' },
    '2026-12-21': { in: '09:20', out: '18:00' }, '2026-12-22': { in: '09:00', out: '18:00' },
    '2026-12-24': { in: '15:40', out: '23:00' }, '2026-12-25': { in: '09:00', out: '18:00' },
    '2026-12-26': { in: '09:00', out: '15:00' }, '2026-12-28': { in: '09:00', out: '18:00' },
    '2026-12-29': { in: '14:00', out: '22:50' }, '2026-12-30': { in: '14:00', out: '20:00' },
    '2026-12-31': { in: '09:00', out: '18:00' },
  },
  chathurya: {
    '2026-12-01': { in: '', out: '', leave: true }, '2026-12-02': { in: '', out: '', leave: true },
    '2026-12-03': { in: '', out: '', leave: true }, '2026-12-04': { in: '', out: '', leave: true },
    '2026-12-05': { in: '', out: '', leave: true }, '2026-12-20': { in: '', out: '', leave: true },
    '2026-12-06': { in: '14:00', out: '23:00' }, '2026-12-19': { in: '21:00', out: '22:30' },
    '2026-12-26': { in: '15:00', out: '22:50' }, '2026-12-27': { in: '14:00', out: '22:50' },
  },
  sandamini: { '2026-12-05': { in: '', out: '', leave: true }, '2026-12-06': { in: '14:00', out: '23:00' }, '2026-12-12': { in: '', out: '', leave: true } },
} };
const pad = (n: number) => String(n).padStart(2, '0');
const hoursBetween = (start: string, end: string) => {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number); const [eh, em] = end.split(':').map(Number);
  let mins = eh * 60 + em - sh * 60 - sm; if (mins < 0) mins += 1440;
  return mins / 60;
};
const money = (amount: number) => `Rs ${Math.round(amount).toLocaleString('en-LK')}`;

export default function PayslipPage() {
  const [month, setMonth] = useState('2026-12');
  const [employees, setEmployees] = useState(initialEmployees);
  const [attendance, setAttendance] = useState<Attendance>({});
  const [selected, setSelected] = useState('jathusan');
  const [notice, setNotice] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [newName, setNewName] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [referenceImages, setReferenceImages] = useState<ReferenceImage[]>([]);
  const imageUrls = useRef<string[]>([]);
  useEffect(() => () => imageUrls.current.forEach((url) => URL.revokeObjectURL(url)), []);
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cooler-city-payroll-v1');
      if (saved) {
        const data = JSON.parse(saved); const savedAttendance: Attendance = data.attendance || {};
        const mergedAttendance: Attendance = { ...photoAttendance, ...savedAttendance };
        for (const [period, people] of Object.entries(photoAttendance)) {
          mergedAttendance[period] = { ...people, ...savedAttendance[period] };
          for (const [person, entries] of Object.entries(people)) {
            const savedEntries = savedAttendance[period]?.[person] || {};
            mergedAttendance[period][person] = { ...entries, ...savedEntries };
            for (const [date, seedShift] of Object.entries(entries)) {
              mergedAttendance[period][person][date] = { ...seedShift, ...savedEntries[date], leave: savedEntries[date]?.leave ?? seedShift.leave };
            }
          }
        }
        const defaultsById = new Map(initialEmployees.map((item) => [item.id, item]));
        const loadedEmployees: Employee[] = Array.isArray(data.employees)
          ? data.employees.map((item: Employee) => {
              const defaults = defaultsById.get(item.id);
              return { ...defaults, ...item, email: item.email?.trim() || defaults?.email || '' };
            })
          : initialEmployees;
        setEmployees(loadedEmployees); setAttendance(mergedAttendance);
      } else setAttendance(photoAttendance);
    } catch { /* start with an empty local payroll */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem('cooler-city-payroll-v1', JSON.stringify({ employees, attendance })); }, [employees, attendance, loaded]);

  const [year, monthNo] = month.split('-').map(Number);
  const days = new Date(year, monthNo, 0).getDate();
  const employee = employees.find((e) => e.id === selected) || employees[0];
  const shifts = attendance[month]?.[selected] || {};
  const rows = useMemo(() => Array.from({ length: days }, (_, i) => {
    const day = i + 1; const key = `${year}-${pad(monthNo)}-${pad(day)}`; const shift = shifts[key] || { in: '', out: '' };
    const hours = hoursBetween(shift.in, shift.out); const late = shift.in && shift.in > '09:00' ? hoursBetween('09:00', shift.in) : 0;
    return { key, day, shift, hours, late, overtime: Math.max(0, hours - 9) };
  }), [days, year, monthNo, shifts]);
  const worked = rows.reduce((n, r) => n + r.hours, 0); const overtime = rows.reduce((n, r) => n + r.overtime, 0); const late = rows.reduce((n, r) => n + r.late, 0);
  const present = rows.filter((r) => r.hours > 0).length; const leaveDays = rows.filter((r) => r.shift.leave).length; const lateDays = rows.filter((r) => r.late > 0).length; const approvedOvertime = rows.reduce((sum, row) => sum + (row.shift.overtimeApproved ? row.overtime : 0), 0); const pay = worked * (employee?.rate || 0) + approvedOvertime * (employee?.rate || 0) * 0.5 + (employee?.bonus || 0);

  function updateShift(dayKey: string, field: 'in' | 'out', value: string) {
    setAttendance((prev) => ({ ...prev, [month]: { ...prev[month], [selected]: { ...prev[month]?.[selected], [dayKey]: { ...(prev[month]?.[selected]?.[dayKey] || { in: '', out: '' }), [field]: value, leave: false, overtimeApproved: false } } } }));
  }
  function setLeave(dayKey: string, leave: boolean) {
    setAttendance((prev) => ({ ...prev, [month]: { ...prev[month], [selected]: { ...prev[month]?.[selected], [dayKey]: leave ? { in: '', out: '', leave: true, overtimeApproved: false } : { ...(prev[month]?.[selected]?.[dayKey] || { in: '', out: '' }), leave: false } } } }));
  }
  function setOvertimeApproved(dayKey: string, approved: boolean) {
    setAttendance((prev) => ({ ...prev, [month]: { ...prev[month], [selected]: { ...prev[month]?.[selected], [dayKey]: { ...(prev[month]?.[selected]?.[dayKey] || { in: '', out: '' }), overtimeApproved: approved } } } }));
  }
  function updateEmployee(field: 'rate' | 'bonus', value: string) {
    setEmployees((prev) => prev.map((e) => e.id === selected ? { ...e, [field]: Math.max(0, Number(value) || 0) } : e));
  }
  function updateEmployeeEmail(value: string) {
    setEmployees((prev) => prev.map((e) => e.id === selected ? { ...e, email: value } : e));
  }
  async function emailPayslip() {
    if (!employee.email?.trim()) { setNotice('Add an email address for this employee first.'); window.setTimeout(() => setNotice(''), 3200); return; }
    const pin = window.prompt('Enter the payroll send PIN configured in .env.local:');
    if (!pin) return;
    const subject = `Payslip - ${new Date(year, monthNo - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}`;
    const body = [
      `Payslip for ${employee.name}`,
      `Pay period: ${new Date(year, monthNo - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}`,
      '',
      `Days present: ${present}`,
      `Leave days: ${leaveDays}`,
      `Hours worked: ${worked.toFixed(2)}`,
      `Late days: ${lateDays}`,
      `Late hours: ${late.toFixed(2)}`,
      `Overtime hours (after 9 hours/day): ${overtime.toFixed(2)}`,
      `Approved overtime hours: ${approvedOvertime.toFixed(2)}`,
      `Hourly rate: ${money(employee.rate)}`,
      `Base hourly pay: ${money(worked * employee.rate)}`,
      `Approved overtime premium (+0.5x): ${money(approvedOvertime * employee.rate * 0.5)}`,
      `Bonus: ${money(employee.bonus)}`,
      `Estimated total pay: ${money(pay)}`,
    ].join('\n');
    setSendingEmail(true);
    try {
      const response = await fetch('/api/payslip/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to: employee.email.trim(), subject, text: body, pin }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not send the payslip.');
      setNotice(`Payslip sent to ${employee.email.trim()}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not send the payslip.');
    } finally {
      setSendingEmail(false); window.setTimeout(() => setNotice(''), 4500);
    }
  }
  function downloadCsv() {
    const lines = [['Date', 'Employee', 'Check in', 'Check out', 'Hours', 'Late hours', 'Overtime hours', 'Approved OT hours', 'Hourly rate (LKR)', 'Bonus (LKR)', 'Pay (LKR)']];
    rows.filter((r) => r.hours > 0).forEach((r) => lines.push([r.key, employee.name, r.shift.in, r.shift.out, r.hours.toFixed(2), r.late.toFixed(2), r.overtime.toFixed(2), (r.shift.overtimeApproved ? r.overtime : 0).toFixed(2), String(employee.rate), String(employee.bonus), String(r.hours * employee.rate + (r.shift.overtimeApproved ? r.overtime * employee.rate * 0.5 : 0))]));
    lines.push(['TOTAL', employee.name, '', '', worked.toFixed(2), late.toFixed(2), overtime.toFixed(2), approvedOvertime.toFixed(2), String(employee.rate), String(employee.bonus), String(pay)]);
    const blob = new Blob([lines.map((line) => line.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `payslip-${month}-${employee.id}.csv`; a.click(); URL.revokeObjectURL(url);
  }
  function addEmployee() {
    const name = newName.trim(); if (!name) return;
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    setEmployees((prev) => [...prev, { id, name, rate: 0, bonus: 0 }]); setSelected(id); setNewName('');
  }
  async function importEmployees(file: File | undefined) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const records = Array.isArray(parsed) ? parsed : parsed?.employees || parsed?.staff || parsed?.data;
      if (!Array.isArray(records)) throw new Error('Expected an array of employee records.');
      const imported = records.flatMap((item: unknown) => {
        if (!item || typeof item !== 'object') return [];
        const record = item as Record<string, unknown>;
        const name = String(record.name ?? record.employeeName ?? record.employee_name ?? record.fullName ?? record.full_name ?? '').trim();
        if (!name) return [];
        const email = String(record.email ?? record.emailAddress ?? record.email_address ?? '').trim();
        const candidateId = String(record.id ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
        const existing = employees.find((entry) => entry.id === candidateId || entry.name.toLowerCase() === name.toLowerCase());
        const id = existing?.id || candidateId;
        const numeric = (value: unknown, fallback: number) => Number.isFinite(Number(value)) && value !== '' && value != null ? Math.max(0, Number(value)) : fallback;
        return [{ id, name, email, rate: numeric(record.hourlyRate ?? record.hourly_rate ?? record.rate, existing?.rate || 0), bonus: numeric(record.bonus, existing?.bonus || 0) }];
      });
      if (!imported.length) throw new Error('No employee records with a name were found.');
      setEmployees(imported); setSelected(imported[0].id); setNotice(`Imported ${imported.length} employee${imported.length === 1 ? '' : 's'} from JSON.`);
      window.setTimeout(() => setNotice(''), 3200);
    } catch (error) {
      setNotice(error instanceof Error ? `Could not import JSON: ${error.message}` : 'Could not import this JSON file.');
      window.setTimeout(() => setNotice(''), 4200);
    }
  }
  function addReferenceImages(files: FileList | null) {
    if (!files) return;
    const additions = Array.from(files).filter((file) => file.type.startsWith('image/')).map((file) => {
      const url = URL.createObjectURL(file); imageUrls.current.push(url);
      return { id: `${file.name}-${Date.now()}-${Math.random()}`, name: file.name, url, month };
    });
    setReferenceImages((prev) => [...prev, ...additions]);
  }
  function removeReferenceImage(id: string) {
    setReferenceImages((prev) => {
      const image = prev.find((item) => item.id === id);
      if (image) { URL.revokeObjectURL(image.url); imageUrls.current = imageUrls.current.filter((url) => url !== image.url); }
      return prev.filter((item) => item.id !== id);
    });
  }

  return <main className="payroll-shell">
    <header className="payroll-top"><a className="payroll-brand" href="/">🍦 <span>Cooler City<small>STAFF PAYROLL</small></span></a><span className="saved-pill"><i /> Saved on this device</span></header>
    <div className="payroll-content">
      <div className="payroll-heading"><div><p className="payroll-kicker">People &amp; payroll</p><h1>Monthly payslip</h1><p>Enter attendance, review the hours, then print or download the pay sheet.</p></div><button className="print-button" onClick={() => window.print()}>↗ <span>Print payslip</span></button></div>
      <section className="payroll-panel month-panel"><div><label htmlFor="month">Pay period</label><input id="month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></div><div className="month-note"><span className="month-icon">▦</span><div><strong>{new Date(year, monthNo - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</strong><small>{days} days · Sri Lankan rupees (LKR)</small></div></div><button className="secondary-button" onClick={downloadCsv}>⇩ <span>Download Excel CSV</span></button></section>
      <section className="payroll-panel reference-panel"><div className="reference-head"><div><p className="payroll-kicker">Attendance source</p><h2>Reference photos</h2><p>Attach attendance pages for {new Date(year, monthNo - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })} while you enter or review times.</p></div><label className="upload-button">＋ <span>Upload photos</span><input type="file" accept="image/*" multiple onChange={(e) => { addReferenceImages(e.target.files); e.currentTarget.value = ''; }} /></label></div>
        {referenceImages.filter((image) => image.month === month).length ? <div className="reference-grid">{referenceImages.filter((image) => image.month === month).map((image) => <figure className="reference-image" key={image.id}><Image src={image.url} width={400} height={300} unoptimized alt={`Attendance reference: ${image.name}`} /><figcaption title={image.name}>{image.name}</figcaption><button aria-label={`Remove ${image.name}`} onClick={() => removeReferenceImage(image.id)}>×</button></figure>)}</div> : <div className="upload-drop"><span className="upload-symbol">▧</span><div><strong>No photos attached to this month</strong><small>Upload one or more image pages. A photo covering another month can be attached again after switching months.</small></div><label className="browse-link">Browse files<input type="file" accept="image/*" multiple onChange={(e) => { addReferenceImages(e.target.files); e.currentTarget.value = ''; }} /></label></div>}
        <p className="reference-note">Photos are kept in this page session. Attendance times are still edited in the table below.</p>
      </section>
      <section className="payroll-panel staff-panel"><div className="staff-title"><div><p className="payroll-kicker">Step 1</p><h2>Choose employee</h2></div><div className="staff-tools"><label className="import-employees">⇧ <span>Import employee JSON</span><input type="file" accept=".json,application/json" onChange={(e) => { void importEmployees(e.currentTarget.files?.[0]); e.currentTarget.value = ''; }} /></label><span className="step-badge">01 / 03</span></div></div><div className="staff-grid">{employees.map((e) => <button key={e.id} className={`staff-card ${selected === e.id ? 'active' : ''}`} onClick={() => setSelected(e.id)}><span className="avatar">{e.name.split(/\s+/).map((x) => x[0]).join('').slice(0, 2)}</span><span className="staff-name">{e.name}<small>{e.email || (e.rate ? `${money(e.rate)} / hour` : 'Set hourly rate')}</small></span><span className="staff-arrow">{selected === e.id ? '✓' : '›'}</span></button>)}<div className="add-staff"><input aria-label="New employee name" placeholder="Add employee name" value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addEmployee()} /><button onClick={addEmployee}>+ Add</button></div></div></section>
      {employee && <>
        <section className="summary-grid"><article className="summary-card"><span className="summary-icon blue">◷</span><small>Hours worked</small><strong>{worked.toFixed(1)} <em>hrs</em></strong><span>{present} days present · {leaveDays} leave</span></article><article className="summary-card"><span className="summary-icon amber">↗</span><small>Overtime eligible</small><strong>{overtime.toFixed(1)} <em>hrs</em></strong><span>{approvedOvertime.toFixed(1)} hrs approved</span></article><article className="summary-card"><span className="summary-icon rose">◴</span><small>Late time</small><strong>{late.toFixed(1)} <em>hrs</em></strong><span>After 9:00 AM</span></article><article className="summary-card net-card"><span className="summary-icon green">Rs</span><small>Estimated pay</small><strong>{money(pay)}</strong><span>Includes approved OT premium</span></article></section>
        <section className="payroll-panel attendance-panel"><div className="section-head"><div><p className="payroll-kicker">Step 2</p><h2>Attendance details <span className="editable-tag">✎ Editable</span></h2><p>Enter check in and check out. Overnight shifts are supported.</p></div><div className="rate-fields"><label>Hourly rate <span>LKR</span><input type="number" min="0" value={employee.rate || ''} placeholder="0" onChange={(e) => updateEmployee('rate', e.target.value)} /></label><label>Bonus <span>LKR</span><input type="number" min="0" value={employee.bonus || ''} placeholder="0" onChange={(e) => updateEmployee('bonus', e.target.value)} /></label><label className="email-rate-field">Employee email<input type="email" value={employee.email || ''} placeholder="name@example.com" onChange={(e) => updateEmployeeEmail(e.target.value)} /></label></div></div>
          <div className="attendance-table-wrap"><table className="attendance-table"><thead><tr><th>Date</th><th>Day</th><th>Check in</th><th>Check out</th><th>Hours</th><th>Late</th><th>OT</th><th>Approve OT</th><th>Leave</th></tr></thead><tbody>{rows.map((r) => <tr key={r.key} className={r.shift.leave ? 'leave-row' : ''}><td>{pad(r.day)} {new Date(year, monthNo - 1, r.day).toLocaleDateString('en', { month: 'short' })}</td><td>{new Date(year, monthNo - 1, r.day).toLocaleDateString('en', { weekday: 'short' })}</td><td><input aria-label={`${r.key} check in`} type="time" value={r.shift.in} onChange={(e) => updateShift(r.key, 'in', e.target.value)} /></td><td><input aria-label={`${r.key} check out`} type="time" value={r.shift.out} onChange={(e) => updateShift(r.key, 'out', e.target.value)} /></td><td className="hours-cell">{r.hours ? `${r.hours.toFixed(1)} h` : '—'}</td><td>{r.late ? `${r.late.toFixed(1)} h` : '—'}</td><td>{r.overtime ? <b className="ot-chip">{r.overtime.toFixed(1)} h</b> : '—'}</td><td><label className="ot-approve-control"><input type="checkbox" checked={Boolean(r.overtime && r.shift.overtimeApproved)} disabled={!r.overtime || Boolean(r.shift.leave)} aria-label={`Approve ${r.key} overtime`} onChange={(e) => setOvertimeApproved(r.key, e.target.checked)} />{r.overtime ? (r.shift.overtimeApproved ? 'Approved' : 'Pending') : ''}</label></td><td><label className="leave-control"><input type="checkbox" checked={Boolean(r.shift.leave)} aria-label={`Mark ${r.key} as leave`} onChange={(e) => setLeave(r.key, e.target.checked)} />{r.shift.leave ? 'Leave' : ''}</label></td></tr>)}</tbody></table></div><div className="table-foot"><span>Crossed cells are marked Leave and highlighted red. OT premium is paid only when approved.</span><span>Late check-in starts after 9:00 AM · OT starts after 9 hours/day</span></div>
        </section>
        <section className="payroll-panel slip-panel"><div className="section-head"><div><p className="payroll-kicker">Step 3</p><h2>Pay summary</h2><p>Review the calculation for {employee.name}.</p></div><div className="slip-actions"><button className="secondary-button" onClick={emailPayslip} disabled={sendingEmail}>{sendingEmail ? 'Sending…' : '✉ Email payslip'}</button><button className="primary-button" onClick={() => window.print()}>▤ Generate payslip</button></div></div><div className="slip-lines"><div><span>Base hourly pay <small>{worked.toFixed(1)} hrs × {money(employee.rate)}</small></span><strong>{money(worked * employee.rate)}</strong></div><div><span>Approved OT premium <small>{approvedOvertime.toFixed(1)} hrs × 0.5 rate</small></span><strong>{money(approvedOvertime * employee.rate * 0.5)}</strong></div><div><span>Late time <small>{lateDays} days · {late.toFixed(1)} hours</small></span><strong>—</strong></div><div><span>Leave days</span><strong>{leaveDays}</strong></div><div><span>Bonus</span><strong>{money(employee.bonus)}</strong></div><div className="slip-total"><span>Estimated total pay</span><strong>{money(pay)}</strong></div></div><p className="payroll-footnote">All recorded hours are paid at the hourly rate. Approved overtime adds a 0.5× premium for hours after 9 per day.</p></section>
      </>}
      {notice && <p role="status" className="notice">{notice}</p>}
      <footer className="payroll-footer">Cooler City · Staff payroll <span>Your entries are saved locally in this browser.</span></footer>
    </div>
  </main>;
}
