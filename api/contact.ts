interface ApiRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

export const config = { maxDuration: 30 };

const RECIPIENT_EMAIL = 'roushan.ux@gmail.com';
const FORMSUBMIT_ORIGIN = 'https://www.roushan.in';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sanitizeHeaderText = (value: unknown, fallback: string, maxLength: number) => {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLength);
  return cleaned || fallback;
};

const normalizeOptionalEmail = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const cleaned = value.replace(/[\r\n]+/g, '').trim().slice(0, 254);
  if (!cleaned || !EMAIL_PATTERN.test(cleaned)) return undefined;
  return cleaned;
};

const sendViaFormSubmit = async (
  name: string,
  replyTo: string | undefined,
  subject: string,
  message: string,
) => {
  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(RECIPIENT_EMAIL)}`, {
    method: 'POST',
    signal: AbortSignal.timeout(22_000),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: FORMSUBMIT_ORIGIN,
      Referer: `${FORMSUBMIT_ORIGIN}/`,
    },
    body: JSON.stringify({
      name,
      email: replyTo ?? 'visitor@roushan.in',
      message,
      _subject: subject,
      _template: 'table',
      _captcha: 'false',
    }),
  });

  const rawText = await response.text().catch(() => '');
  let parsed: { success?: unknown; message?: unknown } | null = null;
  try {
    parsed = JSON.parse(rawText) as { success?: unknown; message?: unknown };
  } catch {
    parsed = null;
  }

  const succeeded = response.ok && (parsed?.success === true || parsed?.success === 'true');
  if (!succeeded) {
    throw new Error(`FormSubmit failed (${response.status}): ${String(parsed?.message ?? rawText).slice(0, 200)}`);
  }
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      configured: true,
      provider: 'formsubmit',
      recipient: RECIPIENT_EMAIL,
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST to submit a contact inquiry.' });
  }

  const body = req.body as Record<string, unknown> | undefined;
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Invalid contact payload.' });
  }

  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 40_000) : '';
  if (!message) {
    return res.status(400).json({ error: 'A message is required.' });
  }

  const name = sanitizeHeaderText(body.name, 'Portfolio chat visitor', 120);
  const subject = sanitizeHeaderText(body.subject, 'Portfolio chat transcript', 200);
  const replyTo = normalizeOptionalEmail(body.email);

  try {
    await sendViaFormSubmit(name, replyTo, subject, message);
    return res.status(200).json({ ok: true, provider: 'formsubmit' });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('FormSubmit transcript delivery failed:', msg);
    return res.status(502).json({
      ok: false,
      configured: true,
      error: 'Email delivery is temporarily unavailable. Please try again later.',
    });
  }
}
