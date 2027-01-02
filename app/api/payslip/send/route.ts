import { timingSafeEqual } from 'node:crypto';
import nodemailer from 'nodemailer';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

function secureEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
  const sendPin = process.env.PAYROLL_SEND_PIN;
  if (!gmailUser || !gmailAppPassword || !sendPin) {
    return NextResponse.json({ error: 'Gmail sending is not configured. Add the payroll email settings to .env.local.' }, { status: 503 });
  }

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) return NextResponse.json({ error: 'Request origin was rejected.' }, { status: 403 });
    } catch { return NextResponse.json({ error: 'Request origin was rejected.' }, { status: 403 }); }
  }

  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const payload = body as { to?: unknown; subject?: unknown; text?: unknown; pin?: unknown };

  if (typeof payload.pin !== 'string' || !secureEqual(payload.pin, sendPin)) {
    return NextResponse.json({ error: 'The payroll send PIN is incorrect.' }, { status: 401 });
  }
  const to = typeof payload.to === 'string' ? payload.to.trim() : '';
  const subject = typeof payload.subject === 'string' ? payload.subject.trim() : '';
  const text = typeof payload.text === 'string' ? payload.text : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || !subject || !text || subject.length > 200 || text.length > 12000) {
    return NextResponse.json({ error: 'Please check the recipient and payslip details.' }, { status: 400 });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: gmailUser.trim(), pass: gmailAppPassword.replace(/\s+/g, '') },
    });
    await transporter.sendMail({ from: `Cooler City UOJ <${gmailUser.trim()}>`, to, subject, text });
    return NextResponse.json({ sent: true });
  } catch {
    return NextResponse.json({ error: 'Gmail could not send this payslip. Check the Gmail settings in .env.local.' }, { status: 502 });
  }
}
