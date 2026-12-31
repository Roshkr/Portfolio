import { useEffect } from 'react';
import type { PortfolioRoute } from '../types';
import { SITE_MODIFIED_DATE, SITE_PUBLISHED_DATE, SITE_URL } from '../data/seoContent';

export const usePageMetadata = (route: PortfolioRoute) => {
  useEffect(() => {
    const studyMetadata: Record<string, { title: string; description: string }> = {
      roushani: {
        title: 'Roushani Case Study | Mobile Invoicing UX Design - Roushan Kumar',
        description: 'A mobile-first B2B invoicing UX case study: how Roushan designed a simpler way for service businesses to create branded invoices and reuse client details.',
      },
      umbrella: {
        title: 'Umbrella Case Study | Enterprise Onboarding UX - Roushan Kumar',
        description: 'An enterprise UX case study redesigning a complex third-party NDA onboarding form using five usability sessions, clearer structure, and improved validation.',
      },
      'design-system-icons': {
        title: 'Design System & Iconography Case Study | Roushan Kumar',
        description: 'A product design project exploring reusable interface components, visual consistency, and iconography for digital product experiences.',
      },
      bridge2business: {
        title: 'Bridge2Business Case Study | B2B Website UX Design - Roushan Kumar',
        description: 'A B2B website redesign by Roushan Kumar, focused on clear service messaging, responsive information hierarchy, and brand credibility.',
      },
      maxlence: {
        title: 'Maxlence Case Study | HR and Project Management SaaS - Roushan Kumar',
        description: 'Roushan Kumar designed HR, attendance, and project management workflows for Maxlence, including onboarding and reusable product components.',
      },
      naie: {
        title: 'Naie Case Study | Salon Booking UX by Roushan Kumar',
        description: 'Roushan Kumar designed a mobile salon discovery and booking experience to make services and appointment availability easier to understand.',
      },
    };
    const title = route.page === 'case-study'
      ? studyMetadata[route.caseStudy.id]?.title ?? `${route.caseStudy.title} Case Study | Roushan Kumar`
      : route.page === 'about'
        ? 'About Roushan Kumar | UX/UI Designer in Ahmedabad'
        : 'UX/UI Designer in Ahmedabad | Roushan Kumar';
    const description = route.page === 'case-study'
      ? studyMetadata[route.caseStudy.id]?.description ?? route.caseStudy.subtitle
      : route.page === 'about'
        ? 'Roushan Kumar is a UI UX designer in Ahmedabad, India, working across B2B SaaS, fintech, and enterprise workflows.'
        : 'Roushan Kumar is a UI UX designer in Ahmedabad, India, focused on B2B SaaS, fintech, enterprise workflows, and mobile products.';

    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    const canonicalPath = route.page === 'case-study'
      ? `/case-studies/${route.caseStudy.id}`
      : route.page === 'about' ? '/about' : '/';
    const canonicalUrl = `${SITE_URL}${canonicalPath}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);

    const person = {
      '@type': 'Person',
      name: 'Roushan Kumar',
      '@id': `${SITE_URL}/#person`,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/social-preview.png`,
      jobTitle: 'UI UX Designer',
      description: route.page === 'home'
        ? 'UX/UI designer in Ahmedabad, India, with 6+ years designing B2B SaaS, fintech, enterprise workflows, and mobile products.'
        : description,
      worksFor: {
        '@type': 'Organization',
        name: 'Indus University',
        url: 'https://indusuni.ac.in',
      },
      hasOccupation: {
        '@type': 'Occupation',
        name: 'UI UX Designer',
        skills: 'B2B SaaS, Fintech, Enterprise Workflows, Design Systems, UX/UI Design',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Ahmedabad',
        addressRegion: 'Gujarat',
        addressCountry: 'IN',
      },
      email: 'roushan.ux@gmail.com',
      telephone: '+91-83499-33768',
      alumniOf: [
        { '@type': 'CollegeOrUniversity', name: 'Karnavati University', url: 'https://karnavatiuniversity.edu.in' },
        { '@type': 'CollegeOrUniversity', name: 'Avantika University', url: 'https://www.avantikauniversity.edu.in' },
        { '@type': 'CollegeOrUniversity', name: 'Devi Ahilya Vishwavidyalaya (DAVV)', url: 'https://www.dauniv.ac.in' },
      ],
      sameAs: [
        'https://www.linkedin.com/in/roushankuma/',
        'https://www.behance.net/roushankuma',
        'https://dribbble.com/roushankr',
      ],
      knowsAbout: [
        'UX design', 'UI design', 'Product design', 'B2B SaaS', 'Fintech',
        'Enterprise workflows', 'Mobile experiences', 'User research',
        'Usability testing', 'Information architecture', 'Interaction design',
        'Design systems', 'WCAG accessibility', 'AI-assisted prototyping',
      ],
    };

    const breadcrumbItems = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      ...(route.page === 'about'
        ? [{ '@type': 'ListItem', position: 2, name: 'About', item: `${SITE_URL}/about` }]
        : route.page === 'case-study'
          ? [{ '@type': 'ListItem', position: 2, name: route.caseStudy.title, item: canonicalUrl }]
          : []),
    ];

    const breadcrumb = {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    };

    const schema = route.page === 'case-study'
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Article',
              name: title,
              headline: title,
              url: canonicalUrl,
              description,
              datePublished: SITE_PUBLISHED_DATE,
              dateModified: SITE_MODIFIED_DATE,
              abstract: [
                `Role: ${route.caseStudy.role}.`,
                `Industry: ${route.caseStudy.category}.`,
                `Problem: ${route.caseStudy.overview.split(/\n\s*\n/)[0]}`,
                `Solution: ${route.caseStudy.designText}`,
                `Impact: ${route.caseStudy.impactText || 'No quantified outcome is documented.'}`,
              ].join(' '),
              mainEntityOfPage: canonicalUrl,
              creator: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Roushan Kumar', url: `${SITE_URL}/` },
              author: { '@id': `${SITE_URL}/#person` },
              keywords: route.caseStudy.tags?.join(', '),
            },
            breadcrumb,
          ],
        }
      : route.page === 'about'
        ? {
            '@context': 'https://schema.org',
            '@graph': [
              person,
              {
                '@type': 'WebPage',
                '@id': `${canonicalUrl}#webpage`,
                url: canonicalUrl,
                name: title,
                datePublished: SITE_PUBLISHED_DATE,
                dateModified: SITE_MODIFIED_DATE,
                inLanguage: 'en-IN',
                about: { '@id': `${SITE_URL}/#person` },
                breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
              },
              breadcrumb,
            ],
          }
        : {
            '@context': 'https://schema.org',
            '@graph': [
              person,
              {
                '@type': 'WebSite',
                '@id': `${SITE_URL}/#website`,
                url: `${SITE_URL}/`,
                name: 'Roushan Kumar | UX/UI Designer',
                description,
                inLanguage: 'en-IN',
                publisher: { '@id': `${SITE_URL}/#person` },
              },
              {
                '@type': 'WebPage',
                '@id': `${SITE_URL}/#webpage`,
                url: `${SITE_URL}/`,
                name: title,
                isPartOf: { '@id': `${SITE_URL}/#website` },
                about: { '@id': `${SITE_URL}/#person` },
                datePublished: SITE_PUBLISHED_DATE,
                dateModified: SITE_MODIFIED_DATE,
                inLanguage: 'en-IN',
                speakable: {
                  '@type': 'SpeakableSpecification',
                  cssSelector: ['#home-h1'],
                },
                breadcrumb: { '@id': `${SITE_URL}/#breadcrumb` },
              },
              breadcrumb,
            ],
          };
    const schemaTag = document.querySelector<HTMLScriptElement>('#page-jsonld');
    if (schemaTag) schemaTag.textContent = JSON.stringify(schema);
  }, [route]);
};
