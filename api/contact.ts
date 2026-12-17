import nodemailer from 'nodemailer';
import process from 'node:process';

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

const DEFAULT_RECIPIENT = 'roushan.ux@gmail.com';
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

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const buildHtmlBody = (name: string, replyTo: string | undefined, message: string) => {
  const escapedName = escapeHtml(name);
  const escapedReplyTo = replyTo ? escapeHtml(replyTo) : 'Not shared';
  const escapedMessage = escapeHtml(message).replace(/\n/g, '<br />');
  return [
    '<div style="font-family:system-ui,-apple-system,sans-serif;color:#111827;line-height:1.6;max-width:680px">',
    '<h2 style="margin:0 0 12px;font-size:18px;">Portfolio Chat Inquiry</h2>',
    `<p style="margin:0 0 6px;"><strong>From:</strong> ${escapedName}</p>`,
    `<p style="margin:0 0 16px;"><strong>Visitor Email:</strong> ${escapedReplyTo}</p>`,
    `<div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;white-space:normal;">${escapedMessage}</div>`,
    '</div>',
  ].join('');
};

const getMailConfig = () => {
  const recipient = normalizeOptionalEmail(process.env.CONTACT_RECIPIENT_EMAIL) ?? DEFAULT_RECIPIENT;
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '').trim();
  const gmailUser = normalizeOptionalEmail(process.env.GMAIL_USER) ?? recipient;
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpPortRaw = Number(process.env.SMTP_PORT || 465);
  const smtpPort = Number.isFinite(smtpPortRaw) && smtpPortRaw > 0 ? smtpPortRaw : 465;
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();

  const hasResend = Boolean(resendKey);
  const hasCustomSmtp = Boolean(smtpHost && smtpUser && smtpPass);
  const hasGmailSmtp = Boolean(gmailPass && gmailUser);

  return {
    recipient,
    resendKey,
    resendFrom: process.env.RESEND_FROM_EMAIL?.trim() || 'Portfolio Chat <onboarding@resend.dev>',
    smtp: hasCustomSmtp
      ? {
          host: smtpHost as string,
          port: smtpPort,
          secure: smtpPort === 465,
          user: smtpUser as string,
          pass: smtpPass as string,
          from: process.env.SMTP_FROM?.trim() || (smtpUser as string),
        }
      : hasGmailSmtp
        ? {
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            user: gmailUser,
            pass: gmailPass as string,
            from: `Portfolio Chat <${gmailUser}>`,
          }
        : null,
    hasResend,
    hasSmtp: hasCustomSmtp || hasGmailSmtp,
  };
};

const sendViaResend = async (
  apiKey: string,
  from: string,
  to: string,
  subject: string,
  text: string,
  html: string,
  replyTo?: string,
) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(8_000),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject,
      text,
      html,
    }),
  });
  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`Resend HTTP ${response.status}: ${errorText.slice(0, 200)}`);
  }
};

const sendViaSmtp = async (
  smtp: NonNullable<ReturnType<typeof getMailConfig>['smtp']>,
  to: string,
  subject: string,
  text: string,
  html: string,
  replyTo?: string,
) => {
  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.user, pass: smtp.pass },
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 10_000,
  });

  await transporter.sendMail({
    from: smtp.from,
    to,
    ...(replyTo ? { replyTo } : {}),
    subject,
    text,
    html,
  });
};

const sendViaFormSubmit = async (
  recipient: string,
  name: string,
  replyTo: string | undefined,
  subject: string,
  message: string,
  headers: ApiRequest['headers'],
) => {
  const headerOrigin = typeof headers.origin === 'string' ? headers.origin : '';
  const origin = /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(headerOrigin) || !headerOrigin
    ? 'https://www.roushan.in'
    : headerOrigin;

  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
    method: 'POST',
    signal: AbortSignal.timeout(7_000),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: origin,
      Referer: `${origin.replace(/\/$/, '')}/`,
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
  const mailConfig = getMailConfig();

  if (req.method === 'GET') {
    const configured = mailConfig.hasResend || mailConfig.hasSmtp;
    return res.status(200).json({
      ok: true,
      configured,
      providers: {
        resend: mailConfig.hasResend,
        smtp: mailConfig.hasSmtp,
      },
      recipient: mailConfig.recipient,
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

  const plainText = [
    `From: ${name}`,
    `Visitor Email: ${replyTo ?? 'Not shared'}`,
    '',
    message,
  ].join('\n');
  const htmlBody = buildHtmlBody(name, replyTo, message);

  const errors: string[] = [];

  if (mailConfig.resendKey) {
    try {
      await sendViaResend(
        mailConfig.resendKey,
        mailConfig.resendFrom,
        mailConfig.recipient,
        subject,
        plainText,
        htmlBody,
        replyTo,
      );
      return res.status(200).json({ ok: true, provider: 'resend' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error('Resend transcript delivery failed:', msg);
      errors.push('resend');
    }
  }

  if (mailConfig.smtp) {
    try {
      await sendViaSmtp(
        mailConfig.smtp,
        mailConfig.recipient,
        subject,
        plainText,
        htmlBody,
        replyTo,
      );
      return res.status(200).json({ ok: true, provider: 'smtp' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error('SMTP transcript delivery failed:', msg);
      errors.push('smtp');
    }
  }

  try {
    await sendViaFormSubmit(
      mailConfig.recipient,
      name,
      replyTo,
      subject,
      message,
      req.headers,
    );
    return res.status(200).json({ ok: true, provider: 'formsubmit' });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('FormSubmit transcript delivery failed:', msg);
    errors.push('formsubmit');
  }

  const hasConfiguredServerMailer = mailConfig.hasResend || mailConfig.hasSmtp;
  if (!hasConfiguredServerMailer) {
    return res.status(503).json({
      ok: false,
      configured: false,
      error: 'Email delivery is not configured on the server yet and FormSubmit is unavailable. Add GMAIL_APP_PASSWORD or RESEND_API_KEY in server environment variables.',
    });
  }

  return res.status(502).json({
    ok: false,
    configured: true,
    error: `Email delivery failed (${errors.join(', ')}). Check server mail credentials and logs.`,
  });
}
