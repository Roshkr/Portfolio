export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface OverviewFact {
  term: string;
  value: string;
}

export interface ProjectSummaryRow {
  id: string;
  project: string;
  domain: string;
  problem: string;
  shipped: string;
}

export const SITE_URL = 'https://www.roushan.in';
export const SITE_PUBLISHED_DATE = '2026-01-01';
export const SITE_MODIFIED_DATE = '2026-12-29';

export const HOME_INTRO_SUMMARY =
  'Roushan Kumar is a UX and UI designer in Ahmedabad, India. He helps B2B SaaS, fintech, and enterprise teams turn complex tasks into simple tools. With over six years of work, he has shipped more than 20 products and teaches UX design at Indus University.';

export const HOME_OVERVIEW_FACTS: OverviewFact[] = [
  { term: 'Role', value: 'Senior UX/UI & Product Designer' },
  { term: 'Location', value: 'Ahmedabad, Gujarat, India' },
  { term: 'Experience', value: '6+ years, 20+ shipped products' },
  { term: 'Core Focus', value: 'B2B SaaS, Fintech, Enterprise Tools' },
  { term: 'Current Role', value: 'UX Design, Indus University' },
  { term: 'Key Tools', value: 'Figma, Framer, Miro, AI Prototypes' },
];

export const HOME_PROJECT_SUMMARY_ROWS: ProjectSummaryRow[] = [
  {
    id: 'roushani',
    project: 'Roushani',
    domain: 'B2B SaaS Invoicing',
    problem: 'Manual billing took about 18 minutes per invoice.',
    shipped: 'Mobile-first MVP reducing billing to under 3 minutes.',
  },
  {
    id: 'umbrella',
    project: 'Umbrella',
    domain: 'Enterprise Compliance',
    problem: 'Multi-step NDA form hid required user paths.',
    shipped: 'Clearer step flow validated with 5 user sessions.',
  },
  {
    id: 'design-system-icons',
    project: 'Design System & Icons',
    domain: 'Platform UI System',
    problem: 'Product screens lacked shared rules and icons.',
    shipped: 'Reusable tokens, components, and custom icon set.',
  },
  {
    id: 'bridge2business',
    project: 'Bridge2Business',
    domain: 'B2B Services Web',
    problem: 'Services and contact info were hard to find.',
    shipped: 'Responsive site proposal backed by 5 client interviews.',
  },
  {
    id: 'maxlence',
    project: 'Maxlence',
    domain: 'HR & Project SaaS',
    problem: 'Remote teams juggled split tools for daily work.',
    shipped: 'Unified HR, attendance, and task flows in Figma.',
  },
  {
    id: 'naie',
    project: 'Naie',
    domain: 'Salon Booking App',
    problem: 'Walk-ins left buyers unsure about wait times.',
    shipped: 'Mobile booking concept with live slot clarity.',
  },
];

export const HOME_FAQS: FaqItem[] = [
  {
    id: 'faq-work',
    question: 'What kind of UX work does Roushan Kumar do?',
    answer:
      'Roushan works on B2B SaaS platforms, fintech apps, and internal enterprise tools. He handles user research, task flows, wireframes, interface systems, and usability tests. His goal is to cut friction so teams finish daily work faster with fewer mistakes.',
  },
  {
    id: 'faq-location',
    question: 'Where is Roushan based and can he work remotely?',
    answer:
      'Roushan lives in Ahmedabad, Gujarat, India. He works on-site in Ahmedabad and Gandhinagar, and partners remotely with product teams across India and global time zones. He has collaborated across Noida, Gurugram, Hyderabad, Kerala, and remote enterprise teams.',
  },
  {
    id: 'faq-process',
    question: 'How does Roushan solve complex B2B workflow problems?',
    answer:
      'He starts by talking with real users and mapping where they hesitate. Next, he simplifies the steps, separates key fields, and builds clear prototypes. Finally, he tests the draft with users and checks the built screens with developers before launch.',
  },
  {
    id: 'faq-tools',
    question: 'What tools and AI workflows does Roushan use?',
    answer:
      'Figma is his main tool for screens, prototypes, and shared libraries. He also uses Miro, FigJam, Adobe Creative Suite, Framer, Jira, and VS Code. For faster tests, he builds working prototypes with AI coding tools like Cursor, Claude, and Codex.',
  },
  {
    id: 'faq-contact',
    question: 'How can I contact or hire Roushan Kumar?',
    answer:
      'You can reach Roushan by email at roushan.ux@gmail.com, on WhatsApp, or through the chat window in the footer of this site. He is open to senior product roles, consulting projects, and UX mentoring talks. Visit the About page to view his full background.',
  },
];
