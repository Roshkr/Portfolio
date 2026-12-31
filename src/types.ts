export type ProjectDevice = 'phone' | 'desktop';

export interface CaseStudy {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  tags?: string[];
  heroImage: string;
  /** Optional video to play instead of heroImage (auto-plays muted in loop) */
  heroVideo?: string;
  overview: string;
  role: string;
  team: string;
  timeline: string;
  company?: string;
  status?: string;
  beforeScreen: string;
  beforeDevice?: ProjectDevice;
  afterScreen: string;
  afterDevice?: ProjectDevice;
  beforeVideo?: string;
  afterVideo?: string;
  beforeLabel?: string;
  afterLabel?: string;
  interviewsText: string;
  interviewBullets: string[];
  keyInsights: Array<{ title: string; desc: string }>;
  designText: string;
  designBullets: string[];
  designScreens: Array<{
    title: string;
    image: string;
    note: string;
    device?: ProjectDevice;
    fit?: 'natural';
    /** Optional video that replaces image in the carousel slide */
    videoSrc?: string;
  }>;
  usabilityText: string;
  problem1: { title: string; desc: string; screen?: string; videoSrc?: string; device?: ProjectDevice };
  solution1: { title: string; desc: string; screen?: string; videoSrc?: string; device?: ProjectDevice };
  impactText: string;
  metrics: Array<{ value: string; label: string; context?: string }>;
  learnings: string[];
  nextSteps: string[];
  projectDetails?: Array<{ label: string; value: string }>;
  contributionAreas?: Array<{ title: string; desc: string }>;
  storySections?: Array<{
    eyebrow?: string;
    title: string;
    body?: string;
    bullets?: string[];
  }>;
  visualSections?: Array<{
    eyebrow?: string;
    title: string;
    intro?: string;
    images: Array<{ title: string; image: string; alt: string }>;
  }>;
  liveUrl?: string;
  finalScreens: Array<{
    title: string;
    image: string;
    device?: ProjectDevice;
    /** Optional video shown in the final screens gallery */
    videoSrc?: string;
  }>;
  coreFeatures?: Array<{ title: string; desc: string }>;
}

export type SelectCaseStudy = (caseStudy: CaseStudy) => void;

export type PortfolioRoute =
  | { page: 'home' }
  | { page: 'about' }
  | { page: 'case-study'; caseStudy: CaseStudy };

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company?: string;
  linkedinUrl?: string;
}

export interface ExperienceItem {
  year: string;
  company: string;
  role: string;
  description?: string;
  logoUrl?: string;
  mobileLogoUrl?: string;
  logoInitials?: string;
  logoColor?: string;
  websiteUrl?: string;
  workMode?: string;
}

export interface EducationItem {
  year: string;
  institution: string;
  degree: string;
  details?: string;
  logoUrl?: string;
  mobileLogoUrl?: string;
  websiteUrl?: string;
}

export interface ToolItem {
  name: string;
  desc: string;
  category: string;
  iconName?: string;
  iconUrl?: string;
}
