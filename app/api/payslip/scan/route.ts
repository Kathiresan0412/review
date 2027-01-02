import { NextResponse } from 'next/server';
import { hasValidRequestOrigin } from '@/lib/request-origin';

export const runtime = 'nodejs';
export const maxDuration = 60;

type ScanRow = { employee: string; date: string; checkIn: string; checkOut: string; leave: boolean; confidence: 'high' | 'medium' | 'low'; note: string };

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'Add GEMINI_API_KEY to .env.local to scan handwritten attendance images.' }, { status: 503 });
  if (!hasValidRequestOrigin(request)) return NextResponse.json({ error: 'Request origin was rejected.' }, { status: 403 });

  try {
    const form = await request.formData();
    const month = String(form.get('month') || '');
    const files = form.getAll('images').filter((entry): entry is File => entry instanceof File);
    if (!/^\d{4}-\d{2}$/.test(month) || files.length === 0 || files.length > 8) return NextResponse.json({ error: 'Choose a month and upload 1–8 attendance images.' }, { status: 400 });
    if (files.some((file) => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 3 * 1024 * 1024) || files.reduce((total, file) => total + file.size, 0) > 4 * 1024 * 1024) {
      return NextResponse.json({ error: 'Use JPEG, PNG, or WebP images up to 3 MB each and 4 MB total.' }, { status: 400 });
    }

    const parts: Array<Record<string, unknown>> = [{
      text: `Read these rotated or upright photos of handwritten weekly staff attendance sheets for pay period ${month}. Return JSON with a rows array. Each row has employee (full handwritten name), date (YYYY-MM-DD), checkIn (HH:mm or empty), checkOut (HH:mm or empty), leave (boolean), confidence (high, medium, or low), and note (short reason when uncertain). Extract only dates within ${month}, even if the sheet also shows dates in another month. Each employee has a row and each date is a column. A clearly crossed-out day with no usable times is leave=true. Do not invent or guess a time: leave it empty and set low confidence with a note. Ignore blank cells, totals, and crossed-out values. Include an attendance row only when at least one time is readable or the day is clearly marked leave. Convert 12-hour AM/PM handwriting to 24-hour HH:mm. Preserve the name as written. Do not calculate hours.`,
    }];
    for (const file of files) {
      const bytes = Buffer.from(await file.arrayBuffer());
      parts.push({ inline_data: { mime_type: file.type, data: bytes.toString('base64') } });
    }
    const model = process.env.GEMINI_VISION_MODEL || 'gemini-3.5-flash-lite';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: { responseMimeType: 'application/json', responseJsonSchema: {
          type: 'object', required: ['rows'], properties: {
            rows: { type: 'array', items: { type: 'object', required: ['employee', 'date', 'checkIn', 'checkOut', 'leave', 'confidence', 'note'], properties: {
              employee: { type: 'string' }, date: { type: 'string' }, checkIn: { type: 'string' }, checkOut: { type: 'string' },
              leave: { type: 'boolean' }, confidence: { type: 'string', enum: ['high', 'medium', 'low'] }, note: { type: 'string' },
            } } },
          },
        } },
      }),
      signal: AbortSignal.timeout(55_000),
    });
    const result = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
      error?: { message?: string };
    };
    if (!response.ok) return NextResponse.json({ error: result.error?.message || 'Gemini image scan failed.' }, { status: 502 });
    const text = result.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim();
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
