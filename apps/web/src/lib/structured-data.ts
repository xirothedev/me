import { siteConfig } from './site-config';

export const siteTitle = `${siteConfig.name} — ${siteConfig.jobTitle}`;

export function buildPersonSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.name,
    url: siteConfig.url,
    image: `${siteConfig.url}${siteConfig.avatar}`,
    description: siteConfig.description,
    email: siteConfig.email,
    jobTitle: siteConfig.jobTitle,
    keywords: siteConfig.knowsAbout.join(', '),
    knowsAbout: [...siteConfig.knowsAbout],
    worksFor: {
      '@type': 'Organization',
      name: siteConfig.worksFor,
      url: 'https://github.com/The-Resonance-Team',
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: siteConfig.alumniOf,
    },
    sameAs: Object.values(siteConfig.socials),
  };
}

export function buildOrganizationSchema() {
  const avatarUrl = `${siteConfig.url}${siteConfig.avatar}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    alternateName: siteConfig.handle,
    url: siteConfig.url,
    image: avatarUrl,
    logo: avatarUrl,
    description: siteConfig.description,
    email: siteConfig.email,
    founder: {
      '@type': 'Person',
      name: siteConfig.name,
      url: siteConfig.url,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      email: siteConfig.email,
      contactType: 'inquiries',
      areaServed: 'Worldwide',
      availableLanguage: ['English'],
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: siteConfig.location.locality,
      addressCountry: siteConfig.location.country,
    },
    sameAs: Object.values(siteConfig.socials),
    knowsAbout: [...siteConfig.knowsAbout],
  };
}
