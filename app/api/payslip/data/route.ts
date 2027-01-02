import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { payrollCollection } from '@/lib/payroll-db';
import { hasValidRequestOrigin } from '@/lib/request-origin';

export const runtime = 'nodejs';

function validPin(pin: unknown) {
  const expected = process.env.PAYROLL_SEND_PIN;
  if (typeof pin !== 'string' || !expected) return false;
  const actualBytes = Buffer.from(pin); const expectedBytes = Buffer.from(expected);
  return actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes);
}

export async function POST(request: Request) {
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Request origin was rejected.' }, { status: 403 });
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (!validPin(body.pin)) return NextResponse.json({ error: 'The payroll PIN is incorrect.' }, { status: 401 });
  if (body.action === 'verify') return NextResponse.json({ verified: true });
  if (!process.env.MONGODB_URI) return NextResponse.json({ error: 'Add MONGODB_URI to the server environment to enable saved payroll.' }, { status: 503 });

  try {
    const collection = await payrollCollection();
    if (body.action === 'load') {
      const month = typeof body.month === 'string' ? body.month : '';
      if (!/^\d{4}-\d{2}$/.test(month)) return NextResponse.json({ error: 'Choose a valid pay period.' }, { status: 400 });
      const records = await collection.find({ month }, { projection: { _id: 0, month: 1, employee: 1, shifts: 1 } }).toArray();
      return NextResponse.json({ records });
    }

    if (body.action !== 'save') return NextResponse.json({ error: 'Unknown payroll action.' }, { status: 400 });
    const month = typeof body.month === 'string' ? body.month : '';
    const employee = body.employee;
    const shifts = body.shifts;
    if (!/^\d{4}-\d{2}$/.test(month) || !employee || typeof employee !== 'object' || Array.isArray(employee) || !shifts || typeof shifts !== 'object' || Array.isArray(shifts)) {
      return NextResponse.json({ error: 'Employee, month, and attendance are required.' }, { status: 400 });
    }
    const person = employee as Record<string, unknown>;
    if (typeof person.id !== 'string' || !person.id || typeof person.name !== 'string' || !person.name.trim()) {
      return NextResponse.json({ error: 'Employee name and ID are required.' }, { status: 400 });
    }
    if (Object.keys(shifts).some((date) => !new RegExp(`^${month}-\\d{2}$`).test(date))) {
      return NextResponse.json({ error: 'Attendance contains a date outside the selected month.' }, { status: 400 });
    }
    await collection.updateOne(
      { _id: `${month}:${person.id}` },
      { $set: { month, employee: { id: person.id, name: person.name.trim(), email: typeof person.email === 'string' ? person.email.trim() : '', rate: Math.max(0, Number(person.rate) || 0), overtimeRate: person.overtimeRate == null ? Math.max(0, Number(person.rate) || 0) * 0.5 : Math.max(0, Number(person.overtimeRate) || 0), bonus: Math.max(0, Number(person.bonus) || 0) }, shifts, updatedAt: new Date() } },
      { upsert: true },
    );
    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: 'Could not connect to MongoDB. Check MONGODB_URI, database access, and Atlas network access.' }, { status: 503 });
  }
}
