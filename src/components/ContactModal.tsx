import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Expand, FileText, Mail, MessageCircle, Phone, X } from 'lucide-react';
import { sendContactInquiryBeacon, submitContactInquiry } from '../lib/contactService';
import { findChatAnswer } from '../data/chatAnswers';
import { DESIGNER_INFO } from '../data/portfolioData';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  from: 'visitor' | 'portfolio' | 'system';
  text: string;
  whatsappUrl?: string;
}

interface ChatAction {
  href: string;
  label: string;
  kind: 'whatsapp' | 'email' | 'phone' | 'resume' | 'link';
  external: boolean;
}

const URL_PATTERN = /https?:\/\/[^\s<>()]+/gi;
const EMAIL_ACTION_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_ACTION_PATTERN = /(?:\+91[\s-]?)?83499[\s-]?33768/;

const describeExternalUrl = (rawUrl: string): { label: string; kind: ChatAction['kind'] } | null => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const path = parsed.pathname.toLowerCase();

    if (host === 'wa.me' || host.endsWith('whatsapp.com')) {
      return { label: 'Message on WhatsApp', kind: 'whatsapp' };
    }
    if (host === 'docs.google.com' && path.includes('/document/')) {
      return { label: 'View Resume', kind: 'resume' };
    }
    if (host.endsWith('linkedin.com')) {
      return { label: 'Open LinkedIn', kind: 'link' };
    }
    if (host.endsWith('behance.net')) {
      return { label: 'View Behance', kind: 'link' };
    }
    if (host.endsWith('dribbble.com')) {
      return { label: 'View Dribbble', kind: 'link' };
    }
    if (host === 'roushan.in') {
      if (path.includes('/case-studies/roushani')) return { label: 'View Roushani Case Study', kind: 'link' };
      if (path.includes('/case-studies/umbrella')) return { label: 'View Umbrella Case Study', kind: 'link' };
      if (path.includes('/case-studies/design-system-icons')) return { label: 'View Design System Case Study', kind: 'link' };
      if (path.includes('/case-studies/bridge2business')) return { label: 'View Bridge2Business', kind: 'link' };
      if (path.includes('/case-studies/maxlence')) return { label: 'View Maxlence', kind: 'link' };
      if (path.includes('/case-studies/naie')) return { label: 'View NAIE', kind: 'link' };
      if (path.includes('/about')) return { label: 'Open About Page', kind: 'link' };
      return { label: 'Visit Portfolio', kind: 'link' };
    }
    return { label: `Open ${host}`, kind: 'link' };
  } catch {
    return null;
  }
};

const extractChatActions = (message: ChatMessage): ChatAction[] => {
  if (message.from !== 'portfolio') return [];
  const actions: ChatAction[] = [];
  const seen = new Set<string>();

  const addAction = (action: ChatAction) => {
    const key = action.href.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    actions.push(action);
  };

  if (message.whatsappUrl) {
    const meta = describeExternalUrl(message.whatsappUrl);
    if (meta) {
      addAction({ href: message.whatsappUrl, label: meta.label, kind: meta.kind, external: true });
    }
  }

  const rawUrls = message.text.match(URL_PATTERN) ?? [];
  for (const raw of rawUrls) {
    const cleaned = raw.replace(/[.,!?;:)\]]+$/, '');
    const meta = describeExternalUrl(cleaned);
    if (meta) {
      addAction({ href: cleaned, label: meta.label, kind: meta.kind, external: true });
    }
  }

  const emails = message.text.match(EMAIL_ACTION_PATTERN) ?? [];
  for (const email of emails) {
    addAction({ href: `mailto:${email}`, label: `Email ${email}`, kind: 'email', external: false });
  }

  if (PHONE_ACTION_PATTERN.test(message.text)) {
    addAction({ href: `tel:${DESIGNER_INFO.phone.replace(/\s+/g, '')}`, label: `Call ${DESIGNER_INFO.phone}`, kind: 'phone', external: false });
  }

  const hasKind = (kind: ChatAction['kind']) => actions.some((action) => action.kind === kind);

  if (/\bwhatsapp\b/i.test(message.text) && !hasKind('whatsapp')) {
    addAction({ href: DESIGNER_INFO.whatsappUrl, label: 'Message on WhatsApp', kind: 'whatsapp', external: true });
  }

  if (/\b(?:resume|cv)\b/i.test(message.text) && /\b(?:view|see|check|open|here|below|link|download|my resume|my cv)\b/i.test(message.text) && !hasKind('resume')) {
    addAction({ href: DESIGNER_INFO.resumeUrl, label: 'View Resume', kind: 'resume', external: true });
  }

  if (/\blinkedin\b/i.test(message.text) && !actions.some((a) => a.href.includes('linkedin.com'))) {
    addAction({ href: DESIGNER_INFO.socials.linkedin, label: 'Open LinkedIn', kind: 'link', external: true });
  }

  if (/\bbehance\b/i.test(message.text) && !actions.some((a) => a.href.includes('behance.net'))) {
    addAction({ href: DESIGNER_INFO.socials.behance, label: 'View Behance', kind: 'link', external: true });
  }

  if (/\bdribbble\b/i.test(message.text) && !actions.some((a) => a.href.includes('dribbble.com'))) {
    addAction({ href: DESIGNER_INFO.socials.dribbble, label: 'View Dribbble', kind: 'link', external: true });
  }

  if (/\bportfolio contact link\b|\bcontact link\b/i.test(message.text)) {
    if (!hasKind('whatsapp')) {
      addAction({ href: DESIGNER_INFO.whatsappUrl, label: 'Message on WhatsApp', kind: 'whatsapp', external: true });
    }
    if (!hasKind('email')) {
      addAction({ href: `mailto:${DESIGNER_INFO.email}`, label: `Email ${DESIGNER_INFO.email}`, kind: 'email', external: false });
    }
  }

  return actions;
};

const formatBubbleText = (text: string) => {
  if (!URL_PATTERN.test(text)) return text;
  URL_PATTERN.lastIndex = 0;

  return text
    .replace(/\b(WhatsApp|LinkedIn|Behance|Dribbble)\s+(?:at|on|via)\s+(?:\+91[\s-]?83499[\s-]?33768\s*)?\(?https?:\/\/[^\s<>()]+\)?/gi, (match, channel) => {
      const trailingMatch = match.match(/([.,!?;:]+)$/);
      return `${channel}${trailingMatch ? trailingMatch[1] : ''}`;
    })
    .replace(/\s*\bhere:\s*(?=\(?https?:\/\/)/gi, ' ')
    .replace(/:\s*(?=\(?https?:\/\/)/gi, ' ')
    .replace(URL_PATTERN, (raw) => {
      const cleaned = raw.replace(/[.,!?;:)\]]+$/, '');
      const trailing = raw.slice(cleaned.length);
      try {
        const parsed = new URL(cleaned);
        const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
        if (host === 'wa.me' || host.endsWith('whatsapp.com')) return `WhatsApp${trailing}`;
        if (host === 'docs.google.com') return `the link below${trailing}`;
        if (host.endsWith('linkedin.com')) return `LinkedIn${trailing}`;
        if (host.endsWith('behance.net')) return `Behance${trailing}`;
        if (host.endsWith('dribbble.com')) return `Dribbble${trailing}`;
        if (host === 'roushan.in' && parsed.pathname.includes('/case-studies/')) return `the case study${trailing}`;
        return `${host}${trailing}`;
      } catch {
        return raw;
      }
    })
    .replace(/\b(resume|cv)\s+the link below\b/gi, '$1 below')
    .replace(/\b(LinkedIn|Behance|Dribbble|WhatsApp)\s+\1\b/gi, '$1')
    .replace(/\.\.+/g, '.')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
};

const suggestions = [
  'Tell me about yourself',
  'What roles are you looking for?',
  'How do you approach design?',
  'How do you test your designs?',
];

const VISITOR_EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;

const extractVisitorEmail = (transcript: ChatMessage[]) => {
  for (let i = transcript.length - 1; i >= 0; i -= 1) {
    const item = transcript[i];
    if (item.from !== 'visitor') continue;
    const match = item.text.match(VISITOR_EMAIL_PATTERN);
    if (match?.[0]) return match[0];
  }
  return '';
};

const formatTranscriptInquiry = (transcript: ChatMessage[]) => {
  const transcriptText = transcript
    .map(({ from, text }) => `${from === 'visitor' ? 'Visitor' : from === 'system' ? 'Chat status' : 'Roushan'}: ${text}`)
    .join('\n\n');
  return {
    name: 'Portfolio chat visitor',
    email: extractVisitorEmail(transcript),
    message: `Chat transcript:\n\n${transcriptText}`,
  };
};

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isResponding, setIsResponding] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);
  const sentMessageCountRef = useRef(0);
  const respondingRef = useRef(false);
  const requestControllerRef = useRef<AbortController | null>(null);
  const closedSessionRef = useRef(false);
  const closeChatRef = useRef<() => void>(() => undefined);
  messagesRef.current = messages;

  const flushTranscript = (useBeacon = false) => {
    const transcript = messagesRef.current;
    const hasVisitorMessage = transcript.some((message) => message.from === 'visitor');
    if (!hasVisitorMessage || transcript.length <= sentMessageCountRef.current) return;

    sentMessageCountRef.current = transcript.length;
    const inquiry = formatTranscriptInquiry(transcript);

    if (useBeacon) {
      sendContactInquiryBeacon(inquiry, 'Portfolio chat transcript');
      return;
    }

    void submitContactInquiry(inquiry, 'Portfolio chat transcript').catch((error) => {
      sentMessageCountRef.current = 0;
      console.error('Failed to email the portfolio chat transcript:', error);
    });
  };

  const closeChat = () => {
    if (closedSessionRef.current) return;
    closedSessionRef.current = true;

    requestControllerRef.current?.abort();
    requestControllerRef.current = null;
    respondingRef.current = false;
    setIsResponding(false);
    onClose();
    flushTranscript(false);
  };
  closeChatRef.current = closeChat;

  useEffect(() => {
    if (!isOpen) {
      setMessages([]);
      messagesRef.current = [];
      sentMessageCountRef.current = 0;
      return;
    }
    closedSessionRef.current = false;
    sentMessageCountRef.current = 0;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeChatRef.current();
    };
    const onPageHide = () => {
      flushTranscript(true);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushTranscript(true);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibilityChange);
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const submitQuestion = async (text: string) => {
    const value = text.trim();
    if (!value || respondingRef.current) return;
    const conversation = [...messagesRef.current, { from: 'visitor' as const, text: value }];

    messagesRef.current = conversation;
    setMessages(conversation);
    setQuestion('');
    respondingRef.current = true;
    setIsResponding(true);
    const controller = new AbortController();
    requestControllerRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 26_000);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: conversation
            .filter(({ from }) => from !== 'system')
            .map(({ from, text }) => ({ role: from === 'visitor' ? 'user' : 'model', text })),
        }),
      });
      const result = await response.json() as { reply?: unknown };
      if (!response.ok || typeof result.reply !== 'string') throw new Error('The AI reply was unavailable.');
      setMessages((current) => [...current, { from: 'portfolio', text: result.reply as string }]);
    } catch (error) {
      if (requestControllerRef.current !== controller) return;
      console.warn('AI chat unavailable; using the approved local answer fallback.', error);
      const approvedAnswer = findChatAnswer(value);
      const fallbackReply: ChatMessage = approvedAnswer
        ? { from: 'portfolio', text: approvedAnswer }
        : {
            from: 'portfolio',
            text: "I don't have an approved answer for that yet. You can ask Roushan directly on WhatsApp.",
            whatsappUrl: `${DESIGNER_INFO.whatsappUrl.split('?')[0]}?text=${encodeURIComponent(`Hi Roushan, I have a question from your portfolio: ${value}`)}`,
          };
      setMessages((current) => [...current, fallbackReply]);
    } finally {
      window.clearTimeout(timeoutId);
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        respondingRef.current = false;
        setIsResponding(false);
      }
    }
  };
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-2 backdrop-blur-md sm:p-4"
      onClick={(event) => { if (event.target === event.currentTarget) closeChatRef.current(); }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-chat-title"
        className={`retro-chat-modal relative flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#111111] shadow-2xl sm:rounded-3xl ${isExpanded ? 'h-[calc(100dvh-16px)] max-h-none max-w-none sm:h-[calc(100dvh-40px)]' : 'h-[min(774px,calc(100dvh-16px))] max-h-[calc(100dvh-16px)] sm:h-[min(774px,calc(100dvh-40px))] sm:max-h-[calc(100dvh-40px)] sm:max-w-[950px]'} px-4 pb-4 pt-16 sm:px-6 sm:pb-6 sm:pt-16 lg:px-6`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="absolute right-4 top-3 flex items-center gap-3 text-[#666666] sm:right-6 sm:top-4 sm:gap-4">
          <button type="button" onClick={() => setIsExpanded((value) => !value)} aria-label={isExpanded ? 'Restore dialog size' : 'Expand dialog'} className="hidden rounded-xl p-2 transition-colors hover:bg-slate-100 hover:text-black sm:block">
            <Expand className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => closeChatRef.current()} aria-label="Close dialog" className="retro-chat-close rounded-xl p-2 transition-colors">
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <header className="shrink-0">
          <h2 id="contact-chat-title" className="m-0 max-w-full text-[clamp(1.9rem,7vw,3.625rem)] font-semibold leading-[1.05] tracking-[-0.055em]">
            Let's talk product design.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#656565] sm:mt-3 sm:text-base lg:text-lg">
            Ask about Roushan's work, process, or career. If you'd like a direct follow-up, share your email in the chat. The conversation is emailed to Roushan when you close it.
          </p>
        </header>

        <div aria-live="polite" className="retro-chat-messages my-3 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain py-2 sm:my-6">
          {messages.length === 0 && (
            <div className="retro-chat-empty-state flex h-full min-h-0 flex-col items-center justify-center px-4 text-center">
              <div className="retro-chat-animation relative mb-3 grid place-items-center bg-white">
                <video
                  src="/line-profile-picture.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Roushan profile video"
                  title="Roushan Kumar profile video"
                  className="h-full w-full bg-white object-contain"
                />
              </div>
              <p className="mb-1 mt-3 text-sm font-semibold text-slate-800 sm:text-base">What would you like to know?</p>
              <p className="m-0 max-w-sm text-xs leading-relaxed text-slate-500 sm:text-sm">Choose a topic below or write a question.</p>
            </div>
          )}
          {messages.map((message, index) => {
            const actions = extractChatActions(message);
            const displayText = message.from === 'portfolio' ? formatBubbleText(message.text) : message.text;
            return (
              <div key={`${index}-${message.from}`} className={`flex flex-col ${message.from === 'visitor' ? 'items-end' : 'items-start'}`}>
                <span className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{message.from === 'visitor' ? 'You' : message.from === 'system' ? 'Chat status' : 'Roushan'}</span>
                <div className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[80%] sm:text-base ${message.from === 'visitor' ? 'rounded-br-md bg-[#2b35ee] text-white' : 'rounded-bl-md border border-slate-200 bg-white text-slate-700'}`}>
                  {displayText}
                </div>
                {actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {actions.map((action) => (
                      <a
                        key={`${action.kind}-${action.href}`}
                        href={action.href}
                        target={action.external ? '_blank' : undefined}
                        rel={action.external ? 'noopener noreferrer' : undefined}
                        className="retro-button inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
                      >
                        {action.kind === 'whatsapp' && <MessageCircle className="h-4 w-4" aria-hidden="true" />}
                        {action.kind === 'email' && <Mail className="h-4 w-4" aria-hidden="true" />}
                        {action.kind === 'phone' && <Phone className="h-4 w-4" aria-hidden="true" />}
                        {action.kind === 'resume' && <FileText className="h-4 w-4" aria-hidden="true" />}
                        {action.kind === 'link' && <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
                        <span>{action.label}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {isResponding && (
            <div role="status" aria-label="Roushan is typing" className="flex flex-col items-start">
              <span className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Roushan</span>
              <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3">
                {[0, 1, 2].map((dot) => (
                  <span key={dot} className="h-1.5 w-1.5 animate-pulse rounded-full bg-slate-500" style={{ animationDelay: `${dot * 180}ms` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="flex shrink-0 flex-nowrap gap-2 overflow-x-auto overscroll-x-contain pb-4 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-6">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={isResponding}
              onClick={() => submitQuestion(suggestion)}
              className="min-h-10 shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs leading-tight text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-wait disabled:opacity-60 sm:px-4 sm:py-3 sm:text-sm"
            >
              {suggestion}
            </button>
          ))}
        </div>

        <form className="shrink-0" onSubmit={(event) => { event.preventDefault(); submitQuestion(question); }}>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 transition-colors focus-within:border-[#2b35ee] focus-within:ring-2 focus-within:ring-[#2b35ee]/15">
            <textarea
              ref={inputRef}
              rows={1}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  submitQuestion(question);
                }
              }}
              placeholder="Ask a question or paste a job description..."
              aria-label="Ask a question or paste a job description"
              className="max-h-32 min-h-6 min-w-0 flex-1 resize-y border-0 bg-transparent text-base leading-relaxed text-slate-800 outline-none placeholder:text-slate-400"
            />
            <button type="submit" aria-label="Send question" disabled={!question.trim() || isResponding} className="rounded-lg p-2 text-slate-400 transition-colors enabled:text-[#2b35ee] enabled:hover:bg-[#2b35ee]/5">
              <ArrowUp className={`h-6 w-6 ${isResponding ? 'animate-pulse' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
