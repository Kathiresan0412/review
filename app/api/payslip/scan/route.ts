import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;

type ScanRow = { employee: string; date: string; checkIn: string; checkOut: string; leave: boolean; confidence: 'high' | 'medium' | 'low'; note: string };

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'Add OPENAI_API_KEY to .env.local to scan handwritten attendance images.' }, { status: 503 });
  const origin = request.headers.get('origin');
  if (origin) {
    try { if (new URL(origin).origin !== new URL(request.url).origin) return NextResponse.json({ error: 'Request origin was rejected.' }, { status: 403 }); }
    catch { return NextResponse.json({ error: 'Request origin was rejected.' }, { status: 403 }); }
  }

  try {
    const form = await request.formData();
    const month = String(form.get('month') || '');
    const files = form.getAll('images').filter((entry): entry is File => entry instanceof File);
    if (!/^\d{4}-\d{2}$/.test(month) || files.length === 0 || files.length > 8) return NextResponse.json({ error: 'Choose a month and upload 1–8 attendance images.' }, { status: 400 });
    if (files.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 3 * 1024 * 1024) || files.reduce((total, file) => total + file.size, 0) > 4 * 1024 * 1024) {
      return NextResponse.json({ error: 'Use JPEG, PNG, or WebP images up to 3 MB each and 4 MB total.' }, { status: 400 });
    }

    const content: Array<Record<string, unknown>> = [{
      type: 'input_text',
      text: `Read these rotated or upright photos of handwritten weekly staff attendance sheets for pay period ${month}. Return only JSON: {"rows":[{"employee":"full handwritten name","date":"YYYY-MM-DD","checkIn":"HH:mm or empty","checkOut":"HH:mm or empty","leave":true or false,"confidence":"high|medium|low","note":"short reason when uncertain"}]}. Extract only dates within ${month}, even if the sheet also shows dates in another month. Each employee has a row and each date is a column. A clearly crossed-out day with no usable times is leave=true. Do not invent or guess a time: leave it empty and set low confidence with a note. Ignore blank cells, totals, and crossed-out values. Include an attendance row only when at least one time is readable or the day is clearly marked leave. Convert 12-hour AM/PM handwriting to 24-hour HH:mm. Preserve the name as written. Do not calculate hours.`,
    }];
    for (const file of files) {
      const bytes = Buffer.from(await file.arrayBuffer());
      content.push({ type: 'input_image', image_url: `data:${file.type};base64,${bytes.toString('base64')}`, detail: 'original' });
    }
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_VISION_MODEL || 'gpt-4.1-mini', store: false,
        input: [{ role: 'user', content }],
        text: { format: { type: 'json_schema', name: 'attendance_scan', strict: true, schema: {
          type: 'object', additionalProperties: false, required: ['rows'], properties: {
            rows: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['employee', 'date', 'checkIn', 'checkOut', 'leave', 'confidence', 'note'], properties: {
              employee: { type: 'string' }, date: { type: 'string' }, checkIn: { type: 'string' }, checkOut: { type: 'string' },
              leave: { type: 'boolean' }, confidence: { type: 'string', enum: ['high', 'medium', 'low'] }, note: { type: 'string' },
            } } },
          },
        } } },
      }),
      signal: AbortSignal.timeout(55_000),
    });
    const result = await response.json() as { output?: Array<{ content?: Array<{ type?: string; text?: string }> }>; error?: { message?: string } };
    if (!response.ok) return NextResponse.json({ error: result.error?.message || 'Image scan failed.' }, { status: 502 });
    const text = result.output?.flatMap((item) => item.content || []).find((part) => part.type === 'output_text')?.text;
    if (!text) return NextResponse.json({ error: 'The vision service returned no attendance rows.' }, { status: 502 });
    const parsed = JSON.parse(text) as { rows?: ScanRow[] };
    const rows = Array.isArray(parsed.rows) ? parsed.rows.filter((row) =>
      row && typeof row.employee === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(row.date) && row.date.startsWith(`${month}-`) &&
      (row.checkIn === '' || /^\d{2}:\d{2}$/.test(row.checkIn)) && (row.checkOut === '' || /^\d{2}:\d{2}$/.test(row.checkOut)) && typeof row.leave === 'boolean',
    ) : [];
    return NextResponse.json({ rows });
  } catch {
    return NextResponse.json({ error: 'Could not scan these images. Try clearer, upright photos with the full table visible.' }, { status: 502 });
  }
}
