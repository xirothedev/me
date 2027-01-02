import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { siteConfig } from './site-config';
import { buildOrganizationSchema, buildPersonSchema, siteTitle } from './structured-data';

function homepageVisibleText(): string {
  const files = [
    '../../content/home/bio-default.mdx',
    '../../content/home/bio-long.mdx',
    '../../src/content/work-data.ts',
    '../../src/app/(site)/page.tsx',
  ];
  return files
    .map((file) => readFileSync(join(import.meta.dir, file), 'utf8'))
    .join('\n')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

describe('buildPersonSchema', () => {
  const person: Record<string, unknown> = buildPersonSchema();

  test('keeps the identity fields', () => {
    expect(person['@type']).toBe('Person');
    expect(person.name).toBe(siteConfig.name);
    expect(person.url).toBe(siteConfig.url);
    expect(person.jobTitle).toBe(siteConfig.jobTitle);
  });

  test('carries product terms in keywords and knowsAbout', () => {
    expect(person.knowsAbout).toEqual([...siteConfig.knowsAbout]);
    const keywords = String(person.keywords ?? '');
    for (const term of siteConfig.knowsAbout) {
      expect(keywords).toContain(term);
    }
  });

  test('every product term also appears on the homepage', () => {
    const visible = homepageVisibleText();
    for (const term of siteConfig.knowsAbout) {
      expect(visible).toContain(term.toLowerCase());
    }
  });
});

describe('buildOrganizationSchema', () => {
  const organization = buildOrganizationSchema() as unknown as Record<string, unknown>;

  test('is an Organization for the site with the site URL', () => {
    expect(organization['@type']).toBe('Organization');
    expect(organization.name).toBe(siteConfig.name);
    expect(organization.url).toBe(siteConfig.url);
  });

  test('includes a contactPoint with email and contactType', () => {
    const contactPoint = organization.contactPoint as unknown as Record<string, unknown>;
    expect(contactPoint['@type']).toBe('ContactPoint');
    expect(contactPoint.email).toBe(siteConfig.email);
    expect(String(contactPoint.contactType ?? '').length).toBeGreaterThan(0);
  });

  test('includes a PostalAddress in Vietnam', () => {
    const address = organization.address as unknown as Record<string, unknown>;
    expect(address['@type']).toBe('PostalAddress');
    expect(address.addressLocality).toBe('Ho Chi Minh City');
    expect(address.addressCountry).toBe('VN');
  });
});

describe('siteTitle', () => {
  test('pairs the brand name with the main product phrase', () => {
    expect(siteTitle).toContain(siteConfig.name);
    expect(siteTitle).toContain(siteConfig.jobTitle);
  });
});

describe('buildPersonSchema worksFor', () => {
  test('uses the worksForUrl from site-config', () => {
    const person = buildPersonSchema() as unknown as {
      worksFor?: { url?: unknown };
    };
    expect(person.worksFor?.url).toBe(siteConfig.worksForUrl);
  });
});
