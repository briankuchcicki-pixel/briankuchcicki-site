import type { APIRoute } from 'astro';

// Runs on Vercel as a serverless function. Sends each inquiry to Brian by email via Resend.
// Required environment variables (set in Vercel, never in code):
//   RESEND_API_KEY  – Resend API key
//   INQUIRY_TO      – inbox that receives inquiries
// Optional:
//   INQUIRY_FROM    – verified sender, e.g. "Brian Kuchcicki website <inquiries@yourdomain.com>"
//                     (defaults to Resend's test sender, which can only deliver to the Resend account owner)
export const prerender = false;

const MIN_FILL_MS = 2500; // humans take longer than this to fill a form
const SERVICES: Record<string, string> = { speaking: 'Keynote / speaking', hosting: 'Event hosting', workshop: 'Workshop' };

type Field = { key: string; label: string; required?: boolean; max: number };
const COACHING: Field[] = [
  { key: 'name', label: 'Name', required: true, max: 120 },
  { key: 'email', label: 'Email', required: true, max: 200 },
  { key: 'role', label: 'Role / title', required: true, max: 160 },
  { key: 'organization', label: 'Organization', max: 160 },
  { key: 'goals', label: 'Leadership goals', required: true, max: 3000 },
  { key: 'contact_method', label: 'Preferred contact', max: 40 },
  { key: 'phone', label: 'Phone', max: 40 },
];
const EVENT: Field[] = [
  { key: 'name', label: 'Name', required: true, max: 120 },
  { key: 'email', label: 'Work email', required: true, max: 200 },
  { key: 'organization', label: 'Organization', required: true, max: 160 },
  { key: 'service', label: 'Service', required: true, max: 20 },
  { key: 'event_type', label: 'Event type', required: true, max: 160 },
  { key: 'event_date', label: 'Date(s)', required: true, max: 120 },
  { key: 'location', label: 'City / virtual', required: true, max: 120 },
  { key: 'audience_size', label: 'Audience size', max: 40 },
  { key: 'topic', label: 'Topic', max: 200 },
  { key: 'budget', label: 'Budget range', max: 40 },
  { key: 'notes', label: 'Notes', max: 3000 },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function respond(request: Request, status: number, body: { ok: boolean; error?: string }, kind = 'coaching') {
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  if (wantsJson) return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  // No-JavaScript fallback: send the visitor to a page instead of raw JSON.
  const to = body.ok ? `/thanks?type=${kind}` : `/contact?error=1#${kind === 'event' ? 'event' : 'coaching'}`;
  return new Response(null, { status: 303, headers: { location: to } });
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // some privacy tools strip it; the honeypot and timing checks still apply
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export const POST: APIRoute = async ({ request }) => {
  if (!sameOrigin(request)) return new Response('Forbidden', { status: 403 });
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 400, { ok: false, error: 'We couldn’t read the form.' });
  }
  const get = (k: string) => String(form.get(k) ?? '').trim();
  const kind = get('form_type') === 'event' ? 'event' : 'coaching';

  // Spam protection: honeypot field and minimum fill time. Bots get a quiet "success".
  const started = Number(get('started_at'));
  if (get('website') || (started && Date.now() - started < MIN_FILL_MS)) {
    return respond(request, 200, { ok: true }, kind);
  }

  const fields = kind === 'event' ? EVENT : COACHING;
  const values: Record<string, string> = {};
  for (const f of fields) {
    const v = get(f.key).slice(0, f.max);
    if (f.required && !v) return respond(request, 422, { ok: false, error: `Please fill in “${f.label}”.` }, kind);
    values[f.key] = v;
  }
  if (!EMAIL_RE.test(values.email)) return respond(request, 422, { ok: false, error: 'Please enter a valid email address.' }, kind);
  if (kind === 'event' && !SERVICES[values.service]) return respond(request, 422, { ok: false, error: 'Please choose a service.' }, kind);

  const apiKey = import.meta.env.RESEND_API_KEY ?? process.env.RESEND_API_KEY;
  const to = import.meta.env.INQUIRY_TO ?? process.env.INQUIRY_TO;
  const from = import.meta.env.INQUIRY_FROM ?? process.env.INQUIRY_FROM ?? 'Brian Kuchcicki website <onboarding@resend.dev>';
  if (!apiKey || !to) {
    console.error('Inquiry form is not configured: set RESEND_API_KEY and INQUIRY_TO.');
    return respond(request, 503, { ok: false, error: 'The form isn’t accepting messages yet.' }, kind);
  }

  const label = kind === 'event' ? `${SERVICES[values.service]} inquiry` : 'Coaching inquiry';
  const subject = `${label}: ${values.name}${values.organization ? ` (${values.organization})` : ''}`;
  const lines = fields.filter((f) => values[f.key]).map((f) => `${f.label}: ${f.key === 'service' ? SERVICES[values.service] : values[f.key]}`);
  const text = `New ${label.toLowerCase()} from the website.\n\n${lines.join('\n')}\n\nReply to this email to respond directly.`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: values.email, subject, text }),
    });
    if (!res.ok) {
      console.error('Resend error', res.status, await res.text());
      return respond(request, 502, { ok: false, error: 'Your message didn’t go through.' }, kind);
    }
  } catch (err) {
    console.error('Resend request failed', err);
    return respond(request, 502, { ok: false, error: 'Your message didn’t go through.' }, kind);
  }
  return respond(request, 200, { ok: true }, kind);
};

export const GET: APIRoute = () => new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
