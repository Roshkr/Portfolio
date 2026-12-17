import { DESIGNER_INFO } from '../data/portfolioData';

export interface ContactInquiry {
  name: string;
  email: string;
  message: string;
}

export const submitContactInquiry = async (
  inquiry: ContactInquiry,
  subject: string,
) => {
  const serializedBody = JSON.stringify({
    ...inquiry,
    subject,
  });
  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    keepalive: serializedBody.length < 60_000,
    body: serializedBody,
  });

  const payload = await response.json().catch(() => null) as { error?: unknown } | null;
  if (!response.ok) {
    throw new Error(typeof payload?.error === 'string' ? payload.error : 'Contact service rejected the inquiry.');
  }
};

export const sendContactInquiryBeacon = (
  inquiry: ContactInquiry,
  subject: string,
) => {
  const body = JSON.stringify({ ...inquiry, subject });
  if (body.length < 60_000 && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    const sent = navigator.sendBeacon('/api/contact', new Blob([body], { type: 'application/json' }));
    if (sent) return;
  }
  void fetch('/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    keepalive: body.length < 60_000,
    body,
  }).catch(() => undefined);
};

export const createContactMailto = (inquiry: ContactInquiry, subject: string) => {
  const body = `Hi Roushan,\n\n${inquiry.message}\n\nFrom: ${inquiry.name}\nEmail: ${inquiry.email}`;
  return `mailto:${DESIGNER_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export const createContactGmailUrl = (inquiry: ContactInquiry, subject: string) => {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: DESIGNER_INFO.email,
    su: subject,
    body: `Hi Roushan,\n\n${inquiry.message}\n\nFrom: ${inquiry.name}\nEmail: ${inquiry.email}`,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
};

export const copyTextToClipboard = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const input = document.createElement('textarea');
  input.value = text;
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  let copied = false;
  try {
    input.select();
    copied = document.execCommand('copy');
  } finally {
    input.remove();
  }
  if (!copied) throw new Error('Clipboard access is unavailable.');
};
