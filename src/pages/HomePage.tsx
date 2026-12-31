import type { MouseEvent } from 'react';
import type { CaseStudy, SelectCaseStudy } from '../types';
import { DESIGNER_INFO } from '../data/portfolioData';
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
    </div>
  );
};
