import React, { lazy, Suspense, useState, useEffect } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import {
  DESIGNER_INFO,
  CREATIVE_TOOLKIT,
  EXPERIENCES,
  EDUCATIONS,
} from '../data/portfolioData';
import { CompanyLogoMark } from '../components/CompanyLogoMarks';
import { WindowControls } from '../components/WindowControls';
import cardPhotoBW from '../assets/images/Card Photo BW.jpg';
import lineImage from '../assets/images/Line image.jpg';

const Lanyard = lazy(() => import('../components/Lanyard'));

const WORKED_WITH_LOGOS = EXPERIENCES.map((exp) => ({
  name: exp.company,
  logoUrl: exp.logoUrl,
}));

const LanyardPreview: React.FC<{ height: number; maxWidth: string }> = ({ height, maxWidth }) => (
  <div
    className="about-hero-lanyard mb-4 md:mb-0 flex w-full items-start justify-center md:justify-end"
    style={{ height, maxWidth }}
    aria-hidden="true"
  >
    <div className="relative flex flex-col items-center">
      <div className="h-14 w-7 bg-[#111111] sm:h-16" />
      <div className="h-4 w-9 rounded-sm bg-slate-300 border border-slate-500 -mt-1 z-10" />
      <div
        className="relative -mt-2 overflow-hidden rounded-2xl border-2 border-black bg-white shadow-lg"
        style={{
          width: height >= 500 ? 250 : 185,
          height: height >= 500 ? 352 : 260,
        }}
      >
        <img
          src={cardPhotoBW}
          alt=""
          className="h-full w-full object-cover"
          decoding="async"
          fetchPriority="high"
        />
      </div>
    </div>
  </div>
);

export const AboutPage: React.FC = () => {
  const [viewportWidth, setViewportWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);
  const [mountLanyard, setMountLanyard] = useState(false);
  const isPhoneLayout = viewportWidth < 768;
  const isCompactLayout = viewportWidth < 1024;
  const lanyardHeight = isCompactLayout ? 360 : 560;
  const lanyardMaxWidth = isPhoneLayout ? '100%' : isCompactLayout ? '320px' : '420px';

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const enable = () => {
      if (!cancelled) setMountLanyard(true);
    };
    if (typeof window !== 'undefined' && typeof (window as { requestIdleCallback?: unknown }).requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(enable, { timeout: 120 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(id);
      };
    }
    const timer = globalThis.setTimeout(enable, 40);
    return () => {
      cancelled = true;
      globalThis.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="about-page w-full">
        {/* Hero Bio Section */}
        <section className="about-hero-scroll-track pt-0 pb-0 md:pt-0 md:pb-0 max-w-6xl mx-auto px-4 sm:px-6 xl:px-8 relative">
          <div className="retro-window-titlebar">
            <span>PROFILE.TXT</span>
            <WindowControls />
          </div>

          <div className="about-hero-layout relative flow-root">
            <div className="about-hero-flow relative flow-root">
              {/* ID card hangs from the section titlebar on desktop and leads on small screens. */}
              {mountLanyard ? (
                <Suspense fallback={<LanyardPreview height={lanyardHeight} maxWidth={lanyardMaxWidth} />}>
                  <Lanyard
                    frontImage={cardPhotoBW}
                    backImage={lineImage}
                    backVideo="/line-profile-picture.mp4"
                    backImageFit="contain"
                    frontLogos={WORKED_WITH_LOGOS}
                    orientation="portrait"
                    finish="glossy"
                    size={isCompactLayout ? 0.5 : 0.7}
                    anchor={isPhoneLayout ? 'center' : 'right'}
                    strapLength={isCompactLayout ? 0.85 : 0.6}
                    interactive
                    intro
                    freeDrag
                    className="about-hero-lanyard mb-4 md:mb-0"
                    style={{
                      height: lanyardHeight,
                      maxWidth: lanyardMaxWidth,
                    }}
                  />
                </Suspense>
              ) : (
                <LanyardPreview height={lanyardHeight} maxWidth={lanyardMaxWidth} />
              )}

              {/* Text flows beside the card, then fills the full width below it. */}
              <div className="about-hero-copy-content space-y-4 md:pt-12 lg:pt-16">
                <div className="space-y-3">
                  <h1 className="text-center md:text-left text-balance text-[clamp(3rem,7vw,6.25rem)] font-extrabold tracking-[-0.06em] text-slate-950 leading-[1.02]">
                    I design clear workflows for complex products.
                  </h1>
                  <p className="flow-root border-2 border-black bg-[#000080] px-3 py-2 text-base sm:text-xl font-bold text-white">
                    UI UX Designer &#8226; B2B SaaS &amp; enterprise
                  </p>
                </div>
                <div className="about-hero-copy-list space-y-4">
                  <p className="about-hero-copy about-hero-copy-primary">
                    I'm Roushan Kumar, a UI UX designer based in Ahmedabad with 6+ years of experience in B2B and SaaS. I translate user research into meaningful design decisions, structuring information and crafting intuitive interfaces that make complex workflows simple, seamless, and easy to navigate.
                  </p>
                  <p className="about-hero-copy about-hero-copy-secondary">
                    Beyond interfaces, I'm exploring how conversations can shape more intuitive digital experiences.
                  </p>
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-4">
                  <a
                    href={DESIGNER_INFO.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit Roushan Kumar's LinkedIn profile"
                    className="retro-button inline-flex items-center gap-2 px-4 sm:px-6 py-4 text-sm"
                  >
                    <svg className="h-4 w-4 fill-[#0a66c2]" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124ZM3.555 20.452h3.564V9H3.555v11.452Z" />
                    </svg>
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

          </div>
      </section>

      {/* Stats Ribbon */}
      <section className="about-quick-facts-section py-8 border-y border-slate-200 bg-[#fbfbfb]">
        <div className="retro-window-titlebar">
          <span>AT A GLANCE</span>
          <WindowControls />
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 xl:px-8">
          <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-3 sm:gap-6">
            {DESIGNER_INFO.stats.map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center space-y-1 sm:border-l sm:px-4 border-slate-200 first:border-0">
                <span className="text-4xl md:text-5xl font-light text-slate-950 tracking-tight">
                  {stat.value}
                </span>
                <p className="text-sm text-white font-normal">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* More About Me */}
      <section className="about-personal-section">
        <div className="retro-window-titlebar">
          <span>ABOUT.ROUSHAN</span>
          <WindowControls />
        </div>
        <div className="about-personal-body">
          <div className="about-personal-grid">
            <article className="about-personal-card about-personal-card-growth">
              <span>01 / GROWTH</span>
              <h3>I keep learning, and learning from others.</h3>
              <p>I'm curious about how people think and work. I enjoy learning from people with different experiences, and my background in communication and learning informs my interest in human behavior.</p>
            </article>
            <article className="about-personal-card about-personal-card-optimism">
              <span>02 / MINDSET</span>
              <h3>I stay optimistic through challenges.</h3>
              <p>When plans change, I try to stay open, adjust, and work out what to do next.</p>
            </article>
            <article className="about-personal-card about-personal-card-connection">
              <span>03 / CONNECTION</span>
              <h3>I value conversation and reflection.</h3>
              <p>I'm outgoing, but I also need quiet time to think and recharge. I like talking through ideas with people and hearing how they see a problem.</p>
            </article>
            <article className="about-personal-card about-personal-card-teamwork">
              <span>04 / TEAMWORK</span>
              <h3>I bring a positive, collaborative attitude.</h3>
              <p>I enjoy working through design problems with a team. I try to be reliable, clear about my work, and open to feedback.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Creative Toolkit Section (Exact from Framer) */}
      <section className="py-12 md:py-16 max-w-6xl mx-auto px-4 sm:px-6 xl:px-8">
        <div className="retro-window-titlebar">
          <span>TOOLS &amp; SKILLS</span>
          <WindowControls />
        </div>
        <div className="mb-12 space-y-2">
          <span className="text-xs uppercase tracking-wider text-[#2b35ee] font-semibold">
            Tools & Skills
          </span>
          <h2 className="text-3xl md:text-4xl font-normal tracking-tight text-slate-950">
            My creative toolkit!
          </h2>
          <p className="text-sm md:text-base text-slate-500 max-w-xl">
            A focused stack for research, systems, rapid prototyping, and AI-assisted delivery.
          </p>
        </div>

        <div className="about-stack-list">
          {CREATIVE_TOOLKIT.map((tool, idx) => (
            <div
              key={idx}
              style={{ zIndex: idx + 1 }}
              className="about-stack-card bg-[#eef0f3] rounded-[22px] overflow-hidden p-4 md:p-6 flex flex-row items-center gap-4 md:gap-6 hover:bg-[#e7eaf0] transition-colors group/card"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-white p-3 shadow-xs sm:h-20 sm:w-20 sm:p-4">
                {tool.iconUrl ? (
                  <img
                    src={tool.iconUrl}
                    alt={`${tool.name} logo`}
                    className="h-full w-full object-contain"
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.hidden = true;
                      event.currentTarget.nextElementSibling?.removeAttribute('hidden');
                    }}
                  />
                ) : (
                  <Sparkles className="h-7 w-7 text-[#2b35ee]" aria-hidden="true" />
                )}
                {tool.iconUrl && <span hidden><Sparkles className="h-7 w-7 text-[#2b35ee]" aria-hidden="true" /></span>}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {tool.category}
                </span>
                <h3 className="text-base sm:text-lg md:text-xl font-medium text-slate-950 group-hover/card:text-[#2b35ee] transition-colors">
                  {tool.name}
                </h3>
                <p className="text-xs md:text-sm text-slate-600 font-normal leading-relaxed">
                  {tool.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Experience Section */}
      <section className="py-12 md:py-16 max-w-6xl mx-auto px-4 sm:px-6 xl:px-8 border-t border-slate-200 space-y-12">
        <div className="retro-window-titlebar">
          <span>EXPERIENCE.LOG</span>
          <WindowControls />
        </div>
        <div className="space-y-8">
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-[#2b35ee] font-semibold">
              Career History
            </span>
            <h2 className="text-3xl md:text-4xl font-normal tracking-tight text-slate-950">
              Experience
            </h2>
          </div>

          <div className="about-stack-list">
            {EXPERIENCES.map((exp, idx) => (
              <div
                key={idx}
                style={{ zIndex: idx + 1 }}
                className={`about-stack-card bg-[#eef0f3] rounded-[22px] overflow-hidden p-4 md:p-6 flex flex-row items-start sm:items-center gap-4 md:gap-6 hover:bg-[#e7eaf0] transition-colors group/card ${exp.company === 'UID' ? 'min-h-[180px]' : ''}`}
              >
                {/* Left side: Logo/Image with compact reduced height */}
                {exp.logoUrl && (
                  <div className={`w-16 sm:w-36 md:w-40 ${exp.company === 'UID' ? 'h-16 sm:h-36' : 'h-16 sm:h-28 md:h-28'} shrink-0 self-start sm:self-center`}>
                    <CompanyLogoMark
                      company={exp.company}
                      logoUrl={exp.logoUrl}
                      mobileLogoUrl={exp.mobileLogoUrl}
                      websiteUrl={exp.websiteUrl}
                      mobileFlush={Boolean(exp.mobileLogoUrl)}
                      className="w-full h-full"
                    />
                  </div>
                )}

                {/* Right side: Next to logo, all details */}
                <div className="flex-1 min-w-0 w-full flex flex-col justify-center">
                  <div className="space-y-2">
                    <div className="flex flex-col items-start justify-between gap-2 md:flex-row">
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg md:text-xl font-medium text-slate-950">
                          {exp.role}
                        </h3>
                        <div className="flex items-center flex-wrap gap-2 mt-1">
                          {exp.websiteUrl ? (
                            <a
                              href={exp.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="retro-button mt-1 inline-flex h-8 items-center gap-2 whitespace-nowrap px-3 text-xs sm:h-9 sm:text-sm group/link"
                            >
                              <span>{exp.company}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                            </a>
                          ) : (
                            <span className="retro-button mt-1 inline-flex h-8 items-center whitespace-nowrap px-3 text-xs sm:h-9 sm:text-sm">
                              {exp.company}
                            </span>
                          )}
                          {exp.workMode && (
                            <span className="retro-button mt-1 inline-flex h-8 items-center gap-2 whitespace-nowrap px-3 text-xs sm:h-9 sm:text-sm">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#2b35ee] shrink-0"></span>
                              <span>{exp.workMode}</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="whitespace-nowrap text-[11px] sm:text-xs font-semibold px-2 py-1 bg-white/80 rounded-lg text-slate-700 self-start shrink-0 shadow-2xs">
                        {exp.year}
                      </span>
                    </div>

                    {exp.description && (
                      <p className="text-xs md:text-sm text-slate-600 font-normal leading-relaxed">
                        {exp.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Education Section */}
      <section className="py-12 md:py-16 max-w-6xl mx-auto px-4 sm:px-6 xl:px-8 border-t border-slate-200 space-y-12">
        <div className="retro-window-titlebar">
          <span>EDUCATION.LOG</span>
          <WindowControls />
        </div>
        <div className="space-y-8">
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-wider text-[#2b35ee] font-semibold">
              Academic Background
            </span>
            <h2 className="text-3xl md:text-4xl font-normal tracking-tight text-slate-950">
              Education
            </h2>
          </div>

          <div className="about-stack-list">
            {EDUCATIONS.map((edu, idx) => (
              <div
                key={idx}
                style={{ zIndex: idx + 1 }}
                className="about-stack-card bg-[#eef0f3] rounded-[22px] overflow-hidden p-4 md:p-6 flex flex-row items-start sm:items-center gap-4 md:gap-6 hover:bg-[#e7eaf0] transition-colors group/card"
              >
                {/* Left side: Logo with compact reduced height */}
                {edu.logoUrl && (
                  <div className="w-16 sm:w-36 md:w-40 h-16 sm:h-28 md:h-28 shrink-0 self-start sm:self-center">
                    <CompanyLogoMark
                      company={edu.institution}
                      logoUrl={edu.logoUrl}
                      mobileLogoUrl={edu.mobileLogoUrl}
                      websiteUrl={edu.websiteUrl}
                      mobileFlush
                      className="w-full h-full"
                    />
                  </div>
                )}

                {/* Right side: Next to logo, all details */}
                <div className="flex-1 min-w-0 w-full flex flex-col justify-center">
                  <div className="space-y-2">
                    <div className="flex flex-col items-start justify-between gap-2 md:flex-row">
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg md:text-xl font-medium text-slate-950">
                          {edu.degree}
                        </h3>
                        {edu.websiteUrl ? (
                          <a
                            href={edu.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="retro-button mt-1 inline-flex h-8 items-center gap-2 whitespace-nowrap px-3 text-xs sm:h-9 sm:text-sm group/link"
                          >
                            <span className="group-hover/link:underline">
                              {edu.institution}
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                          </a>
                        ) : (
                          <p className="text-xs sm:text-sm font-semibold text-[#2b35ee] mt-1">
                            {edu.institution}
                          </p>
                        )}
                      </div>
                      <span className="whitespace-nowrap text-[11px] sm:text-xs font-semibold px-2 py-1 bg-white/80 rounded-lg text-slate-700 self-start shrink-0 shadow-2xs">
                        {edu.year}
                      </span>
                    </div>

                    {edu.details && (
                      <p className="text-xs md:text-sm text-slate-600 font-normal leading-relaxed">
                        {edu.details}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>



    </div>
  );
};
