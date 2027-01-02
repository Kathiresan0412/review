'use client';

import { useMemo, useState } from 'react';
import decemberPayroll from '../../december.json';

type Employee = { id: string; name: string; rate: number; overtimeRate?: number; bonus: number; email?: string; }
type Shift = { in: string; out: string; leave?: boolean; overtimeApproved?: boolean; }
type Attendance = Record<string, Record<string, Record<string, Shift>>>;
type ScanRow = { employee: string; date: string; checkIn: string; checkOut: string; leave: boolean; confidence: 'high' | 'medium' | 'low'; note: string };

const initialEmployees: Employee[] = decemberPayroll.employees.map((person) => ({ id: person.id, name: person.name, rate: person.hourlyRate, bonus: person.bonus }));
const initialAttendance: Attendance = decemberPayroll.attendance.reduce<Attendance>((result, record) => {
  const period = record.date.slice(0, 7);
  result[period] = { ...result[period], [record.employeeId]: { ...result[period]?.[record.employeeId], [record.date]: { in: record.checkIn, out: record.checkOut, leave: record.leave, overtimeApproved: record.overtimeApproved } } };
  return result;
}, {});
const initialMonth = decemberPayroll.attendance[0]?.date.slice(0, 7) || new Date().toISOString().slice(0, 7);

const pad = (n: number) => String(n).padStart(2, '0');
const hoursBetween = (start: string, end: string) => {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number); const [eh, em] = end.split(':').map(Number);
  let mins = eh * 60 + em - sh * 60 - sm; if (mins < 0) mins += 1440;
  return mins / 60;
};
const money = (amount: number) => `Rs ${Math.round(amount).toLocaleString('en-LK')}`;

export default function PayslipPage() {
  const [month, setMonth] = useState(initialMonth);
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [attendance, setAttendance] = useState<Attendance>(initialAttendance);
  const [selected, setSelected] = useState(initialEmployees[0]?.id || '');
  const [notice, setNotice] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [newName, setNewName] = useState('');
  const [accessPin, setAccessPin] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [savingEmployee, setSavingEmployee] = useState(false);
  const [scanningImages, setScanningImages] = useState(false);
  const [scanRows, setScanRows] = useState<ScanRow[]>([]);
  const [year, monthNo] = month.split('-').map(Number);
  const days = new Date(year, monthNo, 0).getDate();
  const employee = employees.find((e) => e.id === selected) || employees[0];
  const shifts = attendance[month]?.[selected] || {};
  const rows = useMemo(() => Array.from({ length: days }, (_, i) => {
    const day = i + 1; const key = `${year}-${pad(monthNo)}-${pad(day)}`; const shift = shifts[key] || { in: '', out: '' };
    const hours = hoursBetween(shift.in, shift.out);
    return { key, day, shift, hours, overtime: Math.max(0, hours - 9) };
  }), [days, year, monthNo, shifts]);
  const worked = rows.reduce((n, r) => n + r.hours, 0); const overtime = rows.reduce((n, r) => n + r.overtime, 0);
  const present = rows.filter((r) => r.hours > 0).length; const leaveDays = rows.filter((r) => r.shift.leave).length; const approvedOvertime = rows.reduce((sum, row) => sum + (row.shift.overtimeApproved ? row.overtime : 0), 0); const overtimeRate = employee?.overtimeRate ?? (employee?.rate || 0) * 0.5; const pay = worked * (employee?.rate || 0) + approvedOvertime * overtimeRate + (employee?.bonus || 0);

  async function toggleEditing() {
    if (isUnlocked) {
      setIsUnlocked(false); setAccessPin(''); setNotice('Editing locked.');
      window.setTimeout(() => setNotice(''), 2400);
      return;
    }
    const pin = window.prompt('Enter the payroll PIN to unlock editing:');
    if (!pin) return;
    try {
      const response = await fetch('/api/payslip/data', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'verify', pin }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not verify the payroll PIN.');
      setAccessPin(pin); setIsUnlocked(true); setNotice('Editing unlocked.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not verify the payroll PIN.');
    }
    window.setTimeout(() => setNotice(''), 3200);
  }

  function updateShift(dayKey: string, field: 'in' | 'out', value: string) {
    if (!isUnlocked) return;
    setAttendance((prev) => ({ ...prev, [month]: { ...prev[month], [selected]: { ...prev[month]?.[selected], [dayKey]: { ...(prev[month]?.[selected]?.[dayKey] || { in: '', out: '' }), [field]: value, leave: false, overtimeApproved: false } } } }));
  }
  function setLeave(dayKey: string, leave: boolean) {
    if (!isUnlocked) return;
    setAttendance((prev) => ({ ...prev, [month]: { ...prev[month], [selected]: { ...prev[month]?.[selected], [dayKey]: leave ? { in: '', out: '', leave: true, overtimeApproved: false } : { ...(prev[month]?.[selected]?.[dayKey] || { in: '', out: '' }), leave: false } } } }));
  }
  function setOvertimeApproved(dayKey: string, approved: boolean) {
    if (!isUnlocked) return;
    setAttendance((prev) => ({ ...prev, [month]: { ...prev[month], [selected]: { ...prev[month]?.[selected], [dayKey]: { ...(prev[month]?.[selected]?.[dayKey] || { in: '', out: '' }), overtimeApproved: approved } } } }));
  }
  function updateEmployee(field: 'rate' | 'overtimeRate' | 'bonus', value: string) {
    if (!isUnlocked) return;
    setEmployees((prev) => prev.map((e) => e.id === selected ? { ...e, [field]: Math.max(0, Number(value) || 0) } : e));
  }
  function updateEmployeeEmail(value: string) {
    if (!isUnlocked) return;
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
      `Overtime hours (after 9 hours/day): ${overtime.toFixed(2)}`,
      `Approved overtime hours: ${approvedOvertime.toFixed(2)}`,
      `Hourly rate: ${money(employee.rate)}`,
      `OT premium rate per hour: ${money(overtimeRate)}`,
      `Base hourly pay: ${money(worked * employee.rate)}`,
      `Approved overtime premium: ${money(approvedOvertime * overtimeRate)}`,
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
    const lines = [['Date', 'Employee', 'Check in', 'Check out', 'Hours', 'Leave', 'Overtime hours', 'Approved OT hours', 'Hourly rate (LKR)', 'OT premium rate (LKR/hour)', 'Bonus (LKR)', 'Pay (LKR)']];
    rows.forEach((r) => lines.push([r.key, employee.name, r.shift.in, r.shift.out, r.hours.toFixed(2), r.shift.leave ? 'true' : 'false', r.overtime.toFixed(2), (r.shift.overtimeApproved ? r.overtime : 0).toFixed(2), String(employee.rate), String(overtimeRate), String(employee.bonus), String(r.hours * employee.rate + (r.shift.overtimeApproved ? r.overtime * overtimeRate : 0))]));
    lines.push(['TOTAL', employee.name, '', '', worked.toFixed(2), '', overtime.toFixed(2), approvedOvertime.toFixed(2), String(employee.rate), String(overtimeRate), String(employee.bonus), String(pay)]);
    const blob = new Blob([lines.map((line) => line.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `payslip-${month}-${employee.id}.csv`; a.click(); URL.revokeObjectURL(url);
  }
  async function saveEmployeeAttendance(person: Employee = employee) {
    if (!person || !isUnlocked) return;
    const pin = accessPin || window.prompt(`Enter the payroll PIN to save ${person.name}’s attendance:`);
    if (!pin) return;
    setSavingEmployee(true);
    try {
      const response = await fetch('/api/payslip/data', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'save', month, employee: person, shifts: attendance[month]?.[person.id] || {}, pin }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save attendance.');
      setAccessPin(pin); setNotice(`Saved ${person.name}’s attendance for ${month}.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not save attendance.'); }
    finally { setSavingEmployee(false); window.setTimeout(() => setNotice(''), 4500); }
  }
  async function scanAttendanceImages(files: FileList | null) {
    if (!files?.length || !isUnlocked) return;
    setScanningImages(true); setScanRows([]);
    try {
      const form = new FormData(); form.set('month', month);
      Array.from(files).forEach((file) => form.append('images', file));
      const response = await fetch('/api/payslip/scan', { method: 'POST', body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not scan these images.');
      if (!Array.isArray(result.rows) || !result.rows.length) throw new Error(`No attendance rows for ${month} were found in these images.`);
      setScanRows(result.rows); setNotice(`Found ${result.rows.length} draft attendance row${result.rows.length === 1 ? '' : 's'}. Review names, dates, and times below.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not scan these images.'); }
    finally { setScanningImages(false); window.setTimeout(() => setNotice(''), 5500); }
  }
  function updateScanRow(index: number, field: keyof ScanRow, value: string | boolean) {
    if (!isUnlocked) return;
    setScanRows((prev) => prev.map((row, rowIndex) => rowIndex === index ? { ...row, [field]: value } : row));
  }
  function importReviewedScan() {
    if (!scanRows.length || !isUnlocked) return;
    const people = new Map(employees.map((person) => [person.name.trim().toLowerCase(), person]));
    const normalized = scanRows.map((row) => {
      const key = row.employee.trim().toLowerCase();
      let person = people.get(key);
      if (!person) {
        person = { id: key.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `employee-${people.size + 1}`, name: row.employee.trim(), rate: 0, bonus: 0 };
        people.set(key, person);
      }
      return { row, person };
    });
    setEmployees([...new Map([...employees, ...normalized.map(({ person }) => person)].map((person) => [person.id, person])).values()]);
    setAttendance((prev) => {
      const periodData = { ...prev[month] };
      for (const { row, person } of normalized) periodData[person.id] = { ...periodData[person.id], [row.date]: { in: row.leave ? '' : row.checkIn, out: row.leave ? '' : row.checkOut, leave: row.leave, overtimeApproved: false } };
      return { ...prev, [month]: periodData };
    });
    if (normalized[0]) setSelected(normalized[0].person.id);
    setNotice(`Imported ${normalized.length} reviewed attendance row${normalized.length === 1 ? '' : 's'}. Save each employee to keep the data in the app.`);
    setScanRows([]); window.setTimeout(() => setNotice(''), 5000);
  }
  function addEmployee() {
    if (!isUnlocked) return;
    const name = newName.trim(); if (!name) return;
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    setEmployees((prev) => [...prev, { id, name, rate: 0, bonus: 0 }]); setSelected(id); setNewName('');
  }
  function clearAll() {
    if (!isUnlocked) return;
    if (!window.confirm('Clear all employees and attendance currently on this page?')) return;
    setEmployees([]); setAttendance({}); setSelected(''); setNewName(''); setScanRows([]); setAccessPin('');
    setNotice('All employees and attendance cleared.');
    window.setTimeout(() => setNotice(''), 3200);
  }
  async function importEmployees(file: File | undefined) {
    if (!file || !isUnlocked) return;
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
        return [{ id, name, email, rate: numeric(record.hourlyRate ?? record.hourly_rate ?? record.rate, existing?.rate || 0), overtimeRate: record.overtimeRate != null || record.overtime_rate != null ? numeric(record.overtimeRate ?? record.overtime_rate, existing?.overtimeRate ?? 0) : existing?.overtimeRate, bonus: numeric(record.bonus, existing?.bonus || 0) }];
      });
      if (!imported.length) throw new Error('No employee records with a name were found.');
      const attendanceRecords = Array.isArray(parsed) ? [] : parsed?.attendance || parsed?.attendanceRows || [];
      if (!Array.isArray(attendanceRecords)) throw new Error('Attendance must be an array of dated records.');
      const employeeByName = new Map(imported.map((person) => [person.name.trim().toLowerCase(), person]));
      const employeeById = new Map(imported.map((person) => [person.id, person]));
      const attendanceRows = attendanceRecords.flatMap((item: unknown) => {
        if (!item || typeof item !== 'object') return [];
        const record = item as Record<string, unknown>;
        const date = String(record.date ?? '').trim();
        const name = String(record.employeeName ?? record.employee ?? record.name ?? '').trim();
        const person = (record.employeeId ? employeeById.get(String(record.employeeId)) : undefined) || employeeByName.get(name.toLowerCase());
        if (!person || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
        const truthy = (value: unknown) => value === true || ['true', 'yes', '1', 'leave'].includes(String(value ?? '').trim().toLowerCase());
        return [{ person, date, in: String(record.checkIn ?? record.in ?? ''), out: String(record.checkOut ?? record.out ?? ''), leave: truthy(record.leave), overtimeApproved: truthy(record.overtimeApproved ?? record.approved) }];
      });
      setEmployees(imported); setSelected(imported[0].id); setNotice(`Imported ${imported.length} employee${imported.length === 1 ? '' : 's'} from JSON.`);
      if (attendanceRows.length) {
        setAttendance((prev) => {
          const next = { ...prev };
          for (const row of attendanceRows) {
            const period = row.date.slice(0, 7);
            next[period] = { ...next[period], [row.person.id]: { ...next[period]?.[row.person.id], [row.date]: { in: row.leave ? '' : row.in, out: row.leave ? '' : row.out, leave: row.leave, overtimeApproved: row.overtimeApproved } } };
          }
          return next;
        });
        const periods = [...new Set(attendanceRows.map((row) => row.date.slice(0, 7)))];
        if (periods.length === 1) setMonth(periods[0]);
        setNotice(`Imported ${imported.length} employees and ${attendanceRows.length} editable attendance rows from JSON.`);
      }
      window.setTimeout(() => setNotice(''), 3200);
    } catch (error) {
      setNotice(error instanceof Error ? `Could not import JSON: ${error.message}` : 'Could not import this JSON file.');
      window.setTimeout(() => setNotice(''), 4200);
    }
  }
  function parseCsv(text: string): string[][] {
    const records: string[][] = [];
    let row: string[] = []; let cell = ''; let quoted = false;
    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      if (quoted && char === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (char === '"') quoted = !quoted;
      else if (char === ',' && !quoted) { row.push(cell.trim()); cell = ''; }
      else if ((char === '\n' || char === '\r') && !quoted) {
        if (char === '\r' && text[i + 1] === '\n') i += 1;
        row.push(cell.trim()); cell = '';
        if (row.some(Boolean)) records.push(row);
        row = [];
      } else cell += char;
    }
    row.push(cell.trim());
    if (row.some(Boolean)) records.push(row);
    return records;
  }
  async function importAttendanceCsv(selectedFiles: FileList | File[] | undefined) {
    const files = selectedFiles ? Array.from(selectedFiles) : [];
    if (!files.length || !isUnlocked) return;
    try {
      const importedRows = (await Promise.all(files.map(async (file) => {
        const records = parseCsv(await file.text());
        if (records.length < 2) throw new Error(`${file.name}: the CSV has no attendance rows.`);
        const headers = records[0].map((header) => header.replace(/^\uFEFF/, '').trim().toLowerCase());
        const col = (...names: string[]) => headers.findIndex((header) => names.includes(header));
        const dateCol = col('date'); const nameCol = col('employee', 'name');
        const inCol = col('check in', 'check-in', 'in'); const outCol = col('check out', 'check-out', 'out');
        const leaveCol = col('leave', 'on leave'); const approvedCol = col('approved ot hours', 'approved overtime');
        const rateCol = col('hourly rate (lkr)', 'hourly rate', 'rate'); const overtimeRateCol = col('ot premium rate (lkr/hour)', 'overtime rate (lkr/hour)', 'ot rate (lkr/hr)', 'overtime rate'); const bonusCol = col('bonus (lkr)', 'bonus');
        if ([dateCol, nameCol, inCol, outCol].some((index) => index < 0)) throw new Error(`${file.name}: required columns are Date, Employee, Check in, and Check out.`);
        return records.slice(1).map((cells) => ({
          date: cells[dateCol] || '', name: cells[nameCol] || '', checkIn: cells[inCol] || '', checkOut: cells[outCol] || '',
          leave: leaveCol >= 0 && ['true', 'yes', '1', 'leave'].includes((cells[leaveCol] || '').trim().toLowerCase()),
          approved: approvedCol >= 0 && Number(cells[approvedCol]) > 0,
          rate: rateCol >= 0 ? Number(cells[rateCol]) : NaN, overtimeRate: overtimeRateCol >= 0 ? Number(cells[overtimeRateCol]) : NaN, bonus: bonusCol >= 0 ? Number(cells[bonusCol]) : NaN,
        })).filter((record) => /^\d{4}-\d{2}-\d{2}$/.test(record.date) && record.name && record.name.toLowerCase() !== 'total');
      }))).flat();
      if (!importedRows.length) throw new Error('No dated employee attendance rows were found.');
      const employeeByName = new Map(employees.map((entry) => [entry.name.trim().toLowerCase(), entry]));
      const matched = new Map<string, typeof employees[number]>();
      for (const record of importedRows) {
        const key = record.name.trim().toLowerCase();
        let person = employeeByName.get(key);
        if (!person) {
          const id = key.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `employee-${matched.size + 1}`;
          person = { id, name: record.name.trim(), rate: Number.isFinite(record.rate) ? Math.max(0, record.rate) : 0, overtimeRate: Number.isFinite(record.overtimeRate) ? Math.max(0, record.overtimeRate) : undefined, bonus: Number.isFinite(record.bonus) ? Math.max(0, record.bonus) : 0 };
          employeeByName.set(key, person);
        }
        matched.set(person.id, person);
      }
      setAttendance((prev) => {
        const next = { ...prev };
        for (const record of importedRows) {
          const person = employeeByName.get(record.name.trim().toLowerCase())!;
          const period = record.date.slice(0, 7);
          next[period] = { ...next[period], [person.id]: { ...next[period]?.[person.id], [record.date]: { in: record.leave ? '' : record.checkIn, out: record.leave ? '' : record.checkOut, leave: record.leave, overtimeApproved: record.approved } } };
        }
        return next;
      });
      setEmployees((prev) => [...prev.filter((person) => !matched.has(person.id)), ...[...matched.values()].map((person) => {
        const entries = importedRows.filter((row) => employeeByName.get(row.name.trim().toLowerCase())?.id === person.id);
        const rate = entries.find((row) => Number.isFinite(row.rate))?.rate;
        const importedOvertimeRate = entries.find((row) => Number.isFinite(row.overtimeRate))?.overtimeRate;
        const bonus = entries.find((row) => Number.isFinite(row.bonus))?.bonus;
        return { ...person, rate: rate != null ? Math.max(0, rate) : person.rate, overtimeRate: importedOvertimeRate != null ? Math.max(0, importedOvertimeRate) : person.overtimeRate, bonus: bonus != null ? Math.max(0, bonus) : person.bonus };
      })]);
      const periods = [...new Set(importedRows.map((record) => record.date.slice(0, 7)))];
      if (periods.length === 1) setMonth(periods[0]);
      const firstPerson = matched.values().next().value;
      if (firstPerson) setSelected(firstPerson.id);
      setNotice(`Imported ${importedRows.length} attendance row${importedRows.length === 1 ? '' : 's'} for ${matched.size} employee${matched.size === 1 ? '' : 's'} from ${files.length} CSV file${files.length === 1 ? '' : 's'}.`);
      window.setTimeout(() => setNotice(''), 4200);
    } catch (error) {
      setNotice(error instanceof Error ? `Could not import CSV: ${error.message}` : 'Could not import this CSV file.');
      window.setTimeout(() => setNotice(''), 5000);
    }
  }
  return <main className="payroll-shell">
    <header className="payroll-top"><a className="payroll-brand" href="/">🍦 <span>Cooler City<small>STAFF PAYROLL</small></span></a><button className={`lock-toggle ${isUnlocked ? 'unlocked' : ''}`} onClick={() => { void toggleEditing(); }} aria-label={isUnlocked ? 'Lock editing' : 'Unlock editing'} title={isUnlocked ? 'Lock editing' : 'Unlock editing'}>{isUnlocked ? '🔓' : '🔒'}<span>{isUnlocked ? 'Editing unlocked' : 'Editing locked'}</span></button></header>
    <div className="payroll-content">
      <div className="payroll-heading"><div><p className="payroll-kicker">People &amp; payroll</p><h1>Monthly payslip</h1><p>Enter attendance, review the hours, then print or download the pay sheet.</p></div><button className="print-button" onClick={() => window.print()}>↗ <span>Print payslip</span></button></div>
      <section className="payroll-panel month-panel"><div><label htmlFor="month">Pay period</label><input id="month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></div><div className="month-note"><span className="month-icon">▦</span><div><strong>{new Date(year, monthNo - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</strong><small>{days} days · Sri Lankan rupees (LKR)</small></div></div><button className="secondary-button" onClick={downloadCsv} disabled={!employee}>⇩ <span>Download Excel CSV</span></button></section>
      <section className="payroll-panel reference-panel">
        <div className="reference-head">
          <div><p className="payroll-kicker">Attendance source</p><h2>Upload attendance photos</h2><p>Choose one or more photos for {new Date(year, monthNo - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}. Upload starts attendance extraction.</p></div>
          <label className="upload-button">{scanningImages ? '◌ Scanning…' : '✦ Upload & scan'}<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={!isUnlocked || scanningImages} onChange={(e) => { void scanAttendanceImages(e.currentTarget.files); e.currentTarget.value = ''; }} /></label>
        </div>
        <p className="reference-note">The uploaded images are read for attendance and are not saved as photos. Review detected rows before importing them.</p>
        {scanRows.length > 0 && <div className="attendance-table-wrap scan-review"><div className="section-head"><div><p className="payroll-kicker">Review before import</p><h2>{scanRows.length} detected rows</h2><p>Check uncertain handwriting and correct each field before applying the rows.</p></div><button className="primary-button" onClick={importReviewedScan} disabled={!isUnlocked}>Import reviewed rows</button></div><table className="attendance-table"><thead><tr><th>Employee</th><th>Date</th><th>Check in</th><th>Check out</th><th>Leave</th><th>Confidence</th></tr></thead><tbody>{scanRows.map((row, index) => <tr key={`${row.date}-${row.employee}-${index}`}><td><input aria-label={`Detected employee ${index + 1}`} value={row.employee} disabled={!isUnlocked} onChange={(e) => updateScanRow(index, 'employee', e.target.value)} /></td><td><input aria-label={`Detected date ${index + 1}`} type="date" value={row.date} disabled={!isUnlocked} onChange={(e) => updateScanRow(index, 'date', e.target.value)} /></td><td><input aria-label={`Detected check in ${index + 1}`} type="time" value={row.checkIn} disabled={!isUnlocked || row.leave} onChange={(e) => updateScanRow(index, 'checkIn', e.target.value)} /></td><td><input aria-label={`Detected check out ${index + 1}`} type="time" value={row.checkOut} disabled={!isUnlocked || row.leave} onChange={(e) => updateScanRow(index, 'checkOut', e.target.value)} /></td><td><input aria-label={`Detected leave ${index + 1}`} type="checkbox" checked={row.leave} disabled={!isUnlocked} onChange={(e) => updateScanRow(index, 'leave', e.target.checked)} /></td><td title={row.note}>{row.confidence}{row.note ? ` · ${row.note}` : ''}</td></tr>)}</tbody></table></div>}
      </section>
      <section className="payroll-panel staff-panel"><div className="staff-title"><div><p className="payroll-kicker">Step 1</p><h2>Choose employee</h2></div><div className="staff-tools"><button className="clear-all-button" onClick={clearAll} disabled={!isUnlocked}>Clear all</button><label className="import-employees">⇧ <span>Import attendance CSV</span><input type="file" accept=".csv,text/csv" multiple disabled={!isUnlocked} onChange={(e) => { void importAttendanceCsv(e.currentTarget.files || undefined); e.currentTarget.value = ''; }} /></label><label className="import-employees">⇧ <span>Import payroll JSON</span><input type="file" accept=".json,application/json" disabled={!isUnlocked} onChange={(e) => { void importEmployees(e.currentTarget.files?.[0]); e.currentTarget.value = ''; }} /></label><span className="step-badge">01 / 03</span></div></div><div className="staff-grid">{employees.map((e) => <div key={e.id} role="button" tabIndex={0} className={`staff-card ${selected === e.id ? 'active' : ''}`} onClick={() => setSelected(e.id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') setSelected(e.id); }}><span className="avatar">{e.name.split(/\s+/).map((x) => x[0]).join('').slice(0, 2)}</span><span className="staff-name">{e.name}<small>{e.email || (e.rate ? `${money(e.rate)} / hour` : 'Set hourly rate')}</small></span><button className="employee-save" disabled={!isUnlocked || savingEmployee} onClick={(event) => { event.stopPropagation(); void saveEmployeeAttendance(e); }}>Save</button></div>)}<div className="add-staff"><input aria-label="New employee name" placeholder="Add employee name" value={newName} disabled={!isUnlocked} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addEmployee()} /><button onClick={addEmployee} disabled={!isUnlocked}>+ Add</button></div></div></section>
      {employee && <>
        <section className="summary-grid"><article className="summary-card"><span className="summary-icon blue">◷</span><small>Hours worked</small><strong>{worked.toFixed(1)} <em>hrs</em></strong><span>{present} days present · {leaveDays} leave</span></article><article className="summary-card"><span className="summary-icon amber">↗</span><small>Overtime eligible</small><strong>{overtime.toFixed(1)} <em>hrs</em></strong><span>{approvedOvertime.toFixed(1)} hrs approved</span></article><article className="summary-card net-card"><span className="summary-icon green">Rs</span><small>Estimated pay</small><strong>{money(pay)}</strong><span>Includes approved OT premium</span></article></section>
        <section className="payroll-panel attendance-panel"><div className="section-head"><div><p className="payroll-kicker">Step 2</p><h2>Attendance details <span className="editable-tag">✎ Editable</span></h2><p>Enter check in and check out. Overnight shifts are supported.</p></div><div className="rate-fields"><label>Hourly rate <span>LKR</span><input type="number" min="0" value={employee.rate || ''} placeholder="0" disabled={!isUnlocked} onChange={(e) => updateEmployee('rate', e.target.value)} /></label><label>OT premium / hour <span>LKR</span><input type="number" min="0" value={employee.overtimeRate ?? employee.rate * 0.5} disabled={!isUnlocked} onChange={(e) => updateEmployee('overtimeRate', e.target.value)} /></label><label>Bonus <span>LKR</span><input type="number" min="0" value={employee.bonus || ''} placeholder="0" disabled={!isUnlocked} onChange={(e) => updateEmployee('bonus', e.target.value)} /></label><label className="email-rate-field">Employee email<input type="email" value={employee.email || ''} placeholder="name@example.com" disabled={!isUnlocked} onChange={(e) => updateEmployeeEmail(e.target.value)} /></label><button className="primary-button" disabled={!isUnlocked || savingEmployee} onClick={() => void saveEmployeeAttendance()}>{savingEmployee ? 'Saving…' : `Save ${employee.name}`}</button></div></div>
          <div className="attendance-table-wrap"><table className="attendance-table"><thead><tr><th>Date</th><th>Day</th><th>Check in</th><th>Check out</th><th>Hours</th><th>OT</th><th>Approve OT</th><th>Leave</th></tr></thead><tbody>{rows.map((r) => <tr key={r.key} className={r.shift.leave ? 'leave-row' : ''}><td>{pad(r.day)} {new Date(year, monthNo - 1, r.day).toLocaleDateString('en', { month: 'short' })}</td><td>{new Date(year, monthNo - 1, r.day).toLocaleDateString('en', { weekday: 'short' })}</td><td><input aria-label={`${r.key} check in`} type="time" value={r.shift.in} disabled={!isUnlocked} onChange={(e) => updateShift(r.key, 'in', e.target.value)} /></td><td><input aria-label={`${r.key} check out`} type="time" value={r.shift.out} disabled={!isUnlocked} onChange={(e) => updateShift(r.key, 'out', e.target.value)} /></td><td className="hours-cell">{r.hours ? `${r.hours.toFixed(1)} h` : '—'}</td><td>{r.overtime ? <b className="ot-chip">{r.overtime.toFixed(1)} h</b> : '—'}</td><td><label className="ot-approve-control"><input type="checkbox" checked={Boolean(r.overtime && r.shift.overtimeApproved)} disabled={!isUnlocked || !r.overtime || Boolean(r.shift.leave)} aria-label={`Approve ${r.key} overtime`} onChange={(e) => setOvertimeApproved(r.key, e.target.checked)} />{r.overtime ? (r.shift.overtimeApproved ? 'Approved' : 'Pending') : ''}</label></td><td><label className="leave-control"><input type="checkbox" checked={Boolean(r.shift.leave)} disabled={!isUnlocked} aria-label={`Mark ${r.key} as leave`} onChange={(e) => setLeave(r.key, e.target.checked)} />{r.shift.leave ? 'Leave' : ''}</label></td></tr>)}</tbody></table></div><div className="table-foot"><span>Crossed cells are marked Leave and highlighted red. OT premium is paid only when approved.</span><span>OT duration defaults to hours after 9 per day; edit the OT amount per hour above.</span></div>
        </section>
        <section className="payroll-panel slip-panel"><div className="section-head"><div><p className="payroll-kicker">Step 3</p><h2>Pay summary</h2><p>Review the calculation for {employee.name}.</p></div><div className="slip-actions"><button className="secondary-button" onClick={emailPayslip} disabled={sendingEmail}>{sendingEmail ? 'Sending…' : '✉ Email payslip'}</button><button className="primary-button" onClick={() => window.print()}>▤ Generate payslip</button></div></div><div className="slip-lines"><div><span>Base hourly pay <small>{worked.toFixed(1)} hrs × {money(employee.rate)}</small></span><strong>{money(worked * employee.rate)}</strong></div><div><span>Approved OT premium <small>{approvedOvertime.toFixed(1)} hrs × {money(overtimeRate)} / hr</small></span><strong>{money(approvedOvertime * overtimeRate)}</strong></div><div><span>Leave days</span><strong>{leaveDays}</strong></div><div><span>Bonus</span><strong>{money(employee.bonus)}</strong></div><div className="slip-total"><span>Estimated total pay</span><strong>{money(pay)}</strong></div></div><p className="payroll-footnote">All recorded hours are paid at the hourly rate. Approved OT adds the set premium for each OT hour.</p></section>
      </>}
      {notice && <p role="status" className="notice">{notice}</p>}
      <footer className="payroll-footer">Cooler City · Staff payroll <span>Save each employee’s monthly attendance to store it in the app. Download CSV to export or move a copy.</span></footer>
    </div>
  </main>;
}
