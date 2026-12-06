import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { workEntriesData } from '../content/work-data';
import { buildLlmsTxt } from './llms-txt';
import { siteConfig } from './site-config';

function read(relativePath: string): string {
  return readFileSync(join(import.meta.dir, relativePath), 'utf8');
}

function pageSource(slug: string): string {
  return read(`../../content/pages/${slug}.mdx`);
}

function pageBody(slug: string): string {
  const source = pageSource(slug);
  const body = source.slice(source.indexOf('};') + 2);
  return body
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('buildLlmsTxt (generated llms.txt)', () => {
  const llms = buildLlmsTxt();

  test('has a when-to-use section with specific use cases', () => {
    expect(llms).toContain('## When to use this');
    const whenToUse = llms
      .slice(llms.indexOf('## When to use this'))
      .split('\n## ')[0]
      ?.toLowerCase();
    expect(whenToUse).toContain('remote');
    expect(whenToUse).toContain('ocr');
    expect(whenToUse).toContain('tax');
    expect(whenToUse).toContain('contact');
  });

  test('tells agents how to call the site, including Markdown negotiation', () => {
    expect(llms).toContain('Accept: text/markdown');
    expect(llms).toContain('Vary: Accept');
    expect(llms).toContain(`${siteConfig.url}/sitemap.xml`);
  });

  test('renders facts from site-config instead of a static copy', () => {
    expect(llms).toContain(siteConfig.summary);
    expect(llms).toContain(siteConfig.availability);
    expect(llms).toContain(siteConfig.email);
    for (const service of siteConfig.services) {
      expect(llms).toContain(service);
    }
    for (const social of Object.values(siteConfig.socials)) {
      expect(llms).toContain(social);
    }
    for (const page of siteConfig.trustPages) {
      expect(llms).toContain(`${siteConfig.url}${page.path}`);
    }
  });

  test('renders every work entry from work-data', () => {
    for (const entry of workEntriesData) {
      expect(llms).toContain(entry.name);
      expect(llms).toContain(entry.summary);
      expect(llms).toContain(
        entry.href.startsWith('http') ? entry.href : `${siteConfig.url}${entry.href}`,
      );
    }
  });

  test('has no hand-maintained static copy left behind', () => {
    expect(existsSync(join(import.meta.dir, '../../public/llms.txt'))).toBe(false);
  });
});

describe('trust anchor pages', () => {
  for (const slug of ['about', 'contact', 'privacy'] as const) {
    test(`/${slug} has at least 500 characters of content`, () => {
      expect(pageBody(slug).length).toBeGreaterThanOrEqual(500);
    });

    test(`/${slug} is registered as a page`, () => {
      const registry = read('../../src/content/registry.ts');
      expect(registry).toContain(`slug: '${slug}'`);
    });

    test(`/${slug} imports identity facts instead of hard-coding them`, () => {
      const source = pageSource(slug);
      expect(source).toContain("from '@/lib/site-config'");
      expect(source).not.toContain(siteConfig.email);
      expect(source).not.toContain(siteConfig.url);
    });
  }

  test('/contact and /privacy reference the config email', () => {
    expect(pageSource('contact')).toContain('siteConfig.email');
    expect(pageSource('privacy')).toContain('siteConfig.email');
  });

  test('/about names the person and the work', () => {
    const body = pageBody('about');
    expect(body).toContain('Lê Thành Trung');
    expect(body).toContain('TaxEasy');
  });
});

describe('home bios', () => {
  test('reference the config email instead of hard-coding it', () => {
    for (const file of ['bio-default.mdx', 'bio-long.mdx']) {
      const source = read(`../../content/home/${file}`);
      expect(source).toContain('siteConfig.email');
      expect(source).not.toContain(siteConfig.email);
    }
  });
});
