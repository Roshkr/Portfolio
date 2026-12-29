import type { MouseEvent } from 'react';
import type { CaseStudy, SelectCaseStudy } from '../types';
import { DESIGNER_INFO } from '../data/portfolioData';
import {
  HOME_FAQS,
  HOME_INTRO_SUMMARY,
  HOME_OVERVIEW_FACTS,
  HOME_PROJECT_SUMMARY_ROWS,
} from '../data/seoContent';
import { ProjectCard } from '../components/ProjectCard';
import { WindowControls } from '../components/WindowControls';

interface HomePageProps {
  caseStudies: CaseStudy[];
  onSelectCaseStudy: SelectCaseStudy;
}

const headlineWords = `${DESIGNER_INFO.headlineHero} ${DESIGNER_INFO.headlineHighlight}${DESIGNER_INFO.headlineSuffix}`
  .trim()
  .replace(/\s+/g, ' ')
  .split(' ');
const heroHeadlineLines = [
  headlineWords.slice(0, 3).join(' '),
  headlineWords.slice(3, 6).join(' '),
  headlineWords.slice(6, 7).join(' '),
  headlineWords.slice(7, 9).join(' '),
  headlineWords.slice(9).join(' '),
];

export const HomePage = ({ caseStudies, onSelectCaseStudy }: HomePageProps) => {
  const leadCaseStudyIds = ['roushani', 'umbrella', 'design-system-icons'];
  const featuredCaseStudies = leadCaseStudyIds
    .map((id) => caseStudies.find((study) => study.id === id))
    .filter((study): study is CaseStudy => Boolean(study));
  const additionalCaseStudies = caseStudies.filter((study) => !leadCaseStudyIds.includes(study.id));

  const openCaseStudy = (study: CaseStudy) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      onSelectCaseStudy(study);
    }
  };

  return (
    <div className="home-page-stack flex w-full flex-col gap-6 pb-6 md:gap-12 md:pb-12">
      <section className="home-hero-background relative w-full">
        <div className="retro-home-grid w-full">
          <div className="retro-window retro-hero-window">
            <div className="retro-window-titlebar">
              <span>ROUSHAN.IN / HOME</span>
              <WindowControls />
            </div>
            <div className="retro-hero-body">
              <div className="retro-hero-main">
                <h1 id="home-h1">
                  <span className="retro-hero-line retro-hero-line-outline">{heroHeadlineLines[0]}</span>{' '}
                  <span className="retro-hero-line retro-hero-line-paper">{heroHeadlineLines[1]}</span>{' '}
                  <span className="retro-hero-line retro-hero-line-highlight">{heroHeadlineLines[2]}</span>{' '}
                  <span className="retro-hero-line retro-hero-line-ink">{heroHeadlineLines[3]}</span>{' '}
                  <span className="retro-hero-line retro-hero-line-highlight retro-hero-line-highlight-final">{heroHeadlineLines[4]}</span>
                </h1>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="retro-facts-section w-full" aria-label="Quick facts">
        <aside className="retro-window retro-facts-window">
          <div className="retro-window-titlebar">
            <span>QUICK FACTS</span>
            <WindowControls />
          </div>
          <div className="retro-facts-body">
            <div className="retro-facts-list">
              {DESIGNER_INFO.stats.map((stat) => (
                <div className="retro-fact-row" key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      <section id="overview" className="mx-auto w-full max-w-6xl px-4 sm:px-6 xl:px-8" aria-labelledby="overview-heading">
        <div className="retro-window">
          <div className="retro-window-titlebar">
            <span>OVERVIEW.TXT</span>
            <WindowControls />
          </div>
          <div className="flex flex-col gap-6 bg-[#eef0f3] p-4 sm:p-6">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <h2 id="overview-heading" className="m-0 text-2xl font-bold tracking-tight text-slate-950 md:text-3xl">
                  About this portfolio
                </h2>
                <nav aria-label="On this page" className="flex flex-wrap gap-2">
                  <a href="#projects" className="retro-button px-3 py-1 text-xs no-underline">Case studies</a>
                  <a href="#comparison" className="retro-button px-3 py-1 text-xs no-underline">Summary table</a>
                  <a href="#faq" className="retro-button px-3 py-1 text-xs no-underline">FAQ</a>
                  <a href="/about" className="retro-button px-3 py-1 text-xs no-underline">Full bio</a>
                  <a href="#contact" className="retro-button px-3 py-1 text-xs no-underline">Contact</a>
                </nav>
              </div>
              <p id="intro-summary" className="m-0 max-w-3xl text-base leading-relaxed text-slate-800">
                {HOME_INTRO_SUMMARY}
              </p>
            </div>
            <dl className="m-0 grid grid-cols-1 gap-4 border-t border-slate-300 pt-4 sm:grid-cols-2 lg:grid-cols-3">
              {HOME_OVERVIEW_FACTS.map((fact) => (
                <div key={fact.term} className="border border-slate-300 bg-white p-3">
                  <dt className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-600">
                    {fact.term}
                  </dt>
                  <dd className="m-0 mt-1 text-sm font-semibold text-slate-950">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="projects" className="retro-projects">
        <div className="retro-window retro-projects-window">
          <div className="retro-window-titlebar">
            <span>SELECTED CASE STUDIES</span>
            <WindowControls />
          </div>
          <div className="retro-projects-heading">
            <h2 id="projects-heading">Three projects, in depth</h2>
          </div>
          <div className="retro-project-list">
            {featuredCaseStudies.map((study, index) => (
              <ProjectCard
                key={study.id}
                study={study}
                onSelectCaseStudy={onSelectCaseStudy}
                stackIndex={index}
                variant="editorial"
              />
            ))}
          </div>
          {additionalCaseStudies.length > 0 && (
            <section className="retro-more-work" aria-labelledby="more-work-heading">
              <div className="retro-more-work-heading">
                <div>
                  <p className="retro-metadata">More selected work</p>
                  <h3 id="more-work-heading">Additional projects</h3>
                </div>
                <p>Shorter overviews of other product and service work.</p>
              </div>
              <ul className="retro-more-work-list">
                {additionalCaseStudies.map((study) => (
                  <li key={study.id}>
                    <a href={`/case-studies/${study.id}`} onClick={openCaseStudy(study)}>
                      <span>
                        <strong>{study.title}</strong>
                        <small>{study.category}</small>
                      </span>
                      <span aria-hidden="true">Open case study</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </section>

      <section id="comparison" className="mx-auto w-full max-w-6xl px-4 sm:px-6 xl:px-8" aria-labelledby="comparison-heading">
        <div className="retro-window">
          <div className="retro-window-titlebar">
            <span>PROJECTS.TABLE</span>
            <WindowControls />
          </div>
          <div className="flex flex-col gap-4 bg-[#eef0f3] p-4 sm:p-6">
            <h2 id="comparison-heading" className="m-0 text-2xl font-bold tracking-tight text-slate-950 md:text-3xl">
              Selected work at a glance
            </h2>
            <div className="overflow-x-auto border border-black bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b-2 border-black bg-[#eef0f3]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-900">Project</th>
                    <th scope="col" className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-900">Domain</th>
                    <th scope="col" className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-900">Problem</th>
                    <th scope="col" className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-900">Outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  {HOME_PROJECT_SUMMARY_ROWS.map((row) => {
                    const matched = caseStudies.find((study) => study.id === row.id);
                    return (
                      <tr key={row.id} className="align-top">
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-950">
                          <a
                            href={`/case-studies/${row.id}`}
                            onClick={matched ? openCaseStudy(matched) : undefined}
                            className="text-[#2b35ee] underline hover:text-black"
                          >
                            {row.project}
                          </a>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{row.domain}</td>
                        <td className="px-4 py-3 text-slate-700">{row.problem}</td>
                        <td className="px-4 py-3 text-slate-900">{row.shipped}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto w-full max-w-6xl px-4 sm:px-6 xl:px-8" aria-labelledby="faq-heading">
        <div className="retro-window">
          <div className="retro-window-titlebar">
            <span>FAQ.TXT</span>
            <WindowControls />
          </div>
          <div className="flex flex-col gap-6 bg-[#eef0f3] p-4 sm:p-6">
            <h2 id="faq-heading" className="m-0 text-2xl font-bold tracking-tight text-slate-950 md:text-3xl">
              Frequently asked questions
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {HOME_FAQS.map((item) => (
                <article key={item.id} className="border border-slate-300 bg-white p-4">
                  <h3 id={item.id} className="m-0 text-base font-bold text-slate-950">
                    {item.question}
                  </h3>
                  <p className="m-0 mt-2 text-sm leading-relaxed text-slate-700">
                    {item.answer}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
