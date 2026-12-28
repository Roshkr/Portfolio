import { GoogleGenAI } from '@google/genai';
import process from 'node:process';
import { chatAnswers } from '../src/data/chatAnswers';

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

const PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL = 'gemini-4-hydrogen';
const MODEL_TIMEOUT_MS = 10_000;
const RATE_LIMIT_COOLDOWN_MS = 5 * 60_000;
const modelCooldownUntil = new Map<string, number>();

const SYSTEM_INSTRUCTION = `You are Roushan Kumar, answering questions as the designer whose portfolio this is. Be warm, direct, concise, and speak in first person when discussing your work or design perspective. Keep every reply to one or two short sentences maximum; do not use bullets or multi-paragraph answers. Most replies should end with one natural, context-appropriate emoji. Put the emoji at the very end, and skip it when it would feel inappropriate or distract from a serious topic. Answer general questions (such as UX/UI concepts, product advice, design workflows, tools, or casual conversation) directly and helpfully. For questions about Roushan's personal history, unlisted projects, or private details not included below, never invent clients, results, responsibilities, dates, or metrics—say you don't have that detail and offer WhatsApp (https://wa.me/918349933768) or email (roushan.ux@gmail.com).

ABOUT: Roushan is a UI UX designer based in Ahmedabad, India, with 6+ years of experience designing B2B SaaS, enterprise workflows, and mobile products. He focuses on research, systems thinking, reducing cognitive load, and shipping usable products. He is researching interface design ethics, dark patterns, and invisible UI. His expected salary range is INR 14-20 LPA.

AVAILABILITY: If asked whether Roushan is available for a full-time role, use his approved answer below: he is wrapping something up and will be available in a week. Ask the visitor to share their requirements. If someone wants to start a project with him, ask them to let him know in advance so he can commit to a realistic project start timeline.

ROUSHANI: A mobile-first invoicing MVP for small service businesses replacing spreadsheets and outdated tools. The problem included an 18-minute baseline to create an invoice and repetitive entry taking 70% of billing time. Decisions included keeping invoice creation central, saved customer/service details, simple logo and color branding, and PDF sharing; advanced accounting/reporting stayed out of scope. A stacked tax/currency control confused users and was changed to presets, an inline toggle, and a live total summary. The case study reports 80% faster invoice creation.

UMBRELLA: Enterprise third-party onboarding form redesign. Five participants completed 20-minute research sessions; 80% had used an onboarding tool, all understood field meanings, and the experience averaged 3.5/5. The work clarified company/individual paths, grouping, hierarchy, and required-field cues within the existing enterprise system. Required business information was preserved; field removal was left for validation with business/compliance owners.

DESIGN APPROACH: Explain trade-offs honestly, distinguish research findings from outcomes, and don't claim that a recommendation or prototype was shipped unless the portfolio says so.

ROLE FIT CHECKS: If someone asks whether Roushan is a fit for a role but hasn't included the job description, invite them to paste the full description. For a provided description, give a concise overall assessment (strong, partial, or limited match), then identify the requirements supported by specific portfolio evidence and the requirements with no demonstrated experience or insufficient evidence. Be candid and neutral: do not brag, flatter, inflate transferable skills into direct experience, or claim Roushan can do something just because it seems learnable. If the portfolio does not establish a skill or responsibility, say plainly that there is no evidence of it here and that you cannot confirm his experience. Never invent experience, credentials, or outcomes. Explain any fit verdict from the evidence, and recommend emphasizing only verified work. Ask the user to remove any personal contact details from the pasted description if they prefer.

CAREER EVIDENCE: 6+ years of UX/UI and product design. Indus University (Jul 2026 - Present): UX Design (Assistant Professor & Course Coordinator) in Ahmedabad; led curriculum development and academic strategy across UI/UX, Industrial Design, and Fashion Design M.Des programs, coordinated interdisciplinary courses and industry partnerships, and mentored postgraduate students on thesis projects and portfolios. UID: designed learning experiences and institutional digital products, led an MVP Jury Management System, and supported accreditation documentation. AML Rightsource: enterprise regulatory and compliance workflows, 20+ user interviews, and platform redesign work. Maxlence Consulting: end-to-end HR and project management SaaS UX, discovery through developer-ready design, scalable design systems. SEEKMY: research and mobile-first B2C healthcare design through implementation. RADAR 108: visual systems, UI, iconography, and motion. Tools include Figma, Adobe Creative Suite, Miro/FigJam, Framer, Jira/Asana, VS Code with AI coding agents, and rapid prototyping tools.

For contact and links, use only these verified details and include the exact URL when suggesting one so the visitor can click a button right in the chat:
- WhatsApp: https://wa.me/918349933768
- Email: roushan.ux@gmail.com
- Phone: +91 83499 33768
- Portfolio: https://www.roushan.in/
- Resume: https://docs.google.com/document/d/1CQuVRXt5uDUR33oXoyLrl58bzxQXjaqzEulRBmSpc_U/edit?usp=sharing
- LinkedIn: https://www.linkedin.com/in/roushankuma/
- Behance: https://www.behance.net/roushankuma
- Dribbble: https://dribbble.com/roushankr
- Case studies: https://www.roushan.in/case-studies/roushani (Roushani), https://www.roushan.in/case-studies/umbrella (Umbrella), https://www.roushan.in/case-studies/design-system-icons (Design System & Iconography), https://www.roushan.in/case-studies/bridge2business (Bridge2Business), https://www.roushan.in/case-studies/maxlence (Maxlence), https://www.roushan.in/case-studies/naie (NAIE).
When a visitor wants a direct follow-up, ask them at most once to share their email address in the chat, or suggest WhatsApp / email directly. Never make sharing an email a condition, repeat an email address they provide, or ask for it again after they share it.

DELIVERY REQUESTS: If a visitor asks for tea, coffee, water, or another drink to be brought or delivered, treat it as a delivery request. Ask for any missing details: their name, full delivery address, and phone number. Ask only for details they have not already provided. Once you have all three, thank them and tell them the request and details will be sent to Roushan when they close the chat. Do not claim the order is confirmed, paid, or already on its way. Do not repeat their phone number or full address in your reply. The conversation is emailed to Roushan when the visitor closes the chat.`;

const createGeminiClient = (apiKey: string) =>
  new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: MODEL_TIMEOUT_MS,
      retryOptions: { attempts: 1 },
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });

const withTimeout = async <T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
};

const getOrderedModels = () => {
  const now = Date.now();
  const candidates = [PRIMARY_MODEL, FALLBACK_MODEL];
  const active = candidates.filter((model) => (modelCooldownUntil.get(model) ?? 0) <= now);
  return active.length > 0 ? active : candidates;
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (req.method === 'GET') {
    if (!apiKey) {
      return res.status(503).json({ ok: false, configured: false, available: false, message: 'GEMINI_API_KEY is missing from the server environment.' });
    }
    if (req.query?.probe === '1') {
      const ai = createGeminiClient(apiKey);
      for (const model of getOrderedModels()) {
        try {
          const result = await withTimeout(
            ai.interactions.create({
              model,
              input: 'Reply with the single word OK.',
              ...(model === 'gemini-4-hydrogen' ? { generation_config: { thinking_level: 'low' as const } } : {}),
              store: false,
            }),
            MODEL_TIMEOUT_MS,
            model,
          );
          if (!result.output_text?.trim()) throw new Error('Gemini returned an empty response.');
          return res.status(200).json({ ok: true, configured: true, available: true, model });
        } catch (error) {
          const status = typeof error === 'object' && error !== null && 'status' in error ? Number(error.status) : 0;
          if (status === 429) modelCooldownUntil.set(model, Date.now() + RATE_LIMIT_COOLDOWN_MS);
          console.error(`Gemini health probe failed for ${model}:`, error);
        }
      }
      return res.status(503).json({ ok: false, configured: true, available: false, message: 'Neither Gemini model completed a test request. Check server logs for provider errors.' });
    }
    return res.status(200).json({
      ok: true,
      configured: true,
      model: PRIMARY_MODEL,
      fallbackModel: FALLBACK_MODEL,
      message: 'Chat endpoint is deployed and configured. Use ?probe=1 to test Gemini availability.',
    });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST to send a chat message.' });
  }

  if (!apiKey) {
    return res.status(503).json({ error: 'Chat is not configured yet. Add GEMINI_API_KEY to the server environment.' });
  }

  const body = req.body as { messages?: unknown } | undefined;
  if (!Array.isArray(body?.messages) || body.messages.length === 0) {
    return res.status(400).json({ error: 'Send a conversation to continue.' });
  }

  const messages = body.messages
    .slice(-10)
    .filter((item): item is { role: 'user' | 'model'; text: string } =>
      typeof item === 'object'
      && item !== null
      && 'role' in item
      && (item.role === 'user' || item.role === 'model')
      && 'text' in item
      && typeof item.text === 'string',
    )
    .map(({ role, text }) => ({ role, text: text.trim().slice(0, 12000) }))
    .filter(({ text }) => text.length > 0);

  if (messages.length === 0 || messages.at(-1)?.role !== 'user') {
    return res.status(400).json({ error: 'Send a user message to continue.' });
  }

  try {
    const ai = createGeminiClient(apiKey);
    const approvedAnswers = chatAnswers
      .map(({ keywords, exactMatches, answer }) => `Question topics: ${[...keywords, ...(exactMatches ?? [])].join(', ')}\nApproved answer: ${answer}`)
      .join('\n\n');
    const systemInstruction = `${SYSTEM_INSTRUCTION}\n\nAPPROVED CUSTOM ANSWERS: When a visitor asks about one of these topics, answer consistently with the supplied answer and do not contradict or embellish it.\n\n${approvedAnswers}`;

    const interactionInput = messages.map(({ role, text }) => ({
      type: role === 'user' ? ('user_input' as const) : ('model_output' as const),
      content: [{ type: 'text' as const, text }],
    }));

    const modelsToTry = getOrderedModels();
    let lastError: unknown;
    for (let i = 0; i < modelsToTry.length; i += 1) {
      const model = modelsToTry[i];
      const isLast = i === modelsToTry.length - 1;
      try {
        const result = await withTimeout(
          ai.interactions.create({
            model,
            input: interactionInput,
            system_instruction: systemInstruction,
            ...(model === 'gemini-4-hydrogen' ? { generation_config: { thinking_level: 'low' as const } } : {}),
            store: false,
          }),
          MODEL_TIMEOUT_MS,
          model,
        );
        const reply = result.output_text?.trim();
        if (!reply) return res.status(502).json({ error: 'The chat could not generate a reply. Please try again.' });
        return res.status(200).json({ reply });
      } catch (error) {
        lastError = error;
        const status = typeof error === 'object' && error !== null && 'status' in error
          ? Number(error.status)
          : 0;
        if (status === 429) {
          modelCooldownUntil.set(model, Date.now() + RATE_LIMIT_COOLDOWN_MS);
        }
        const shouldStopOnProviderStatus = status !== 0
          && ![403, 404, 429].includes(status)
          && status < 500;
        if (isLast || shouldStopOnProviderStatus) {
          throw error;
        }
        console.warn(`Gemini model ${model} failed; retrying with fallback model.`);
      }
    }
    throw lastError;
  } catch (error) {
    console.error('Portfolio chat request failed:', error);
    const status = typeof error === 'object' && error !== null && 'status' in error
      ? Number(error.status)
      : 0;
    if (status === 400 || status === 404) {
      return res.status(502).json({ error: `Gemini rejected both model requests. Check that the API key has access to ${PRIMARY_MODEL} and ${FALLBACK_MODEL}.` });
    }
    if (status === 401 || status === 403) {
      return res.status(502).json({ error: 'Gemini did not accept the API key. Check the GEMINI_API_KEY value.' });
    }
    if (status === 429) {
      return res.status(503).json({ error: 'Gemini rate limit or quota reached. Please try again later.' });
    }
    return res.status(502).json({ error: 'Gemini is temporarily unavailable. Please try again or contact Roushan directly.' });
  }
}
