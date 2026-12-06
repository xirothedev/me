import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  KNOWN_PATHS,
  acceptsMarkdown,
  homeMarkdown,
  isKnownPath,
  notFoundMarkdown,
  resolveMarkdownNegotiation,
} from './markdown';
import { workEntriesData } from '../content/work-data';
import { siteConfig } from './site-config';

function registrySlugs(path: string): string[] {
  const source = readFileSync(join(import.meta.dir, path), 'utf8');
  return [...source.matchAll(/slug:\s*'([^']+)'/g)].map((match) => match[1] ?? '');
}

describe('acceptsMarkdown', () => {
  test('accepts an explicit text/markdown request', () => {
    expect(acceptsMarkdown('text/markdown')).toBe(true);
    expect(acceptsMarkdown('text/markdown; charset=utf-8')).toBe(true);
    expect(acceptsMarkdown('Text/Markdown')).toBe(true);
  });

  test('accepts Markdown when it outranks HTML or wildcards', () => {
    expect(acceptsMarkdown('text/markdown, text/html;q=0.5')).toBe(true);
    expect(acceptsMarkdown('text/markdown;q=0.9, */*;q=0.1')).toBe(true);
  });

  test('rejects browsers and generic clients', () => {
    expect(acceptsMarkdown(null)).toBe(false);
    expect(acceptsMarkdown(undefined)).toBe(false);
    expect(acceptsMarkdown('')).toBe(false);
    expect(acceptsMarkdown('text/html,application/xhtml+xml,*/*;q=0.8')).toBe(false);
    expect(acceptsMarkdown('*/*')).toBe(false);
  });

  test('rejects Markdown refused or outranked by HTML', () => {
    expect(acceptsMarkdown('text/markdown;q=0')).toBe(false);
    expect(acceptsMarkdown('text/html;q=1, text/markdown;q=0.8')).toBe(false);
  });
});

describe('resolveMarkdownNegotiation', () => {
  test('serves Markdown for the homepage', () => {
    expect(resolveMarkdownNegotiation('/', 'text/markdown')).toBe('markdown-home');
  });

  test('serves a Markdown 404 for unknown paths', () => {
    expect(resolveMarkdownNegotiation('/__ora-404-probe-22xemc7m', 'text/markdown')).toBe(
      'markdown-not-found',
    );
    expect(resolveMarkdownNegotiation('/no-such-page', 'text/markdown')).toBe('markdown-not-found');
  });

  test('passes HTML requests through untouched', () => {
    expect(resolveMarkdownNegotiation('/', 'text/html')).toBe('pass-through');
    expect(resolveMarkdownNegotiation('/no-such-page', 'text/html')).toBe('pass-through');
    expect(resolveMarkdownNegotiation('/no-such-page', '*/*')).toBe('pass-through');
  });

  test('passes known pages through for HTML negotiation today', () => {
    expect(resolveMarkdownNegotiation('/about', 'text/markdown')).toBe('pass-through');
    expect(resolveMarkdownNegotiation('/about/', 'text/markdown')).toBe('pass-through');
    expect(resolveMarkdownNegotiation('/work/taxeasy', 'text/markdown')).toBe('pass-through');
  });

  test('never negotiates static assets or metadata files', () => {
    expect(resolveMarkdownNegotiation('/llms.txt', 'text/markdown')).toBe('pass-through');
    expect(resolveMarkdownNegotiation('/sitemap.xml', 'text/markdown')).toBe('pass-through');
    expect(resolveMarkdownNegotiation('/favicon.ico', 'text/markdown')).toBe('pass-through');
  });
});

describe('homeMarkdown', () => {
  const body = homeMarkdown();

  test('is a nonempty Markdown document', () => {
    expect(body.startsWith('# ')).toBe(true);
    expect(body.length).toBeGreaterThan(500);
  });

  test('names the person, product terms, and contact route', () => {
    expect(body).toContain('Lê Thành Trung');
    expect(body).toContain('AI Driven Software Engineer');
    expect(body).toContain('Tax management SaaS');
    expect(body).toContain('lethanhtrung.trungle@gmail.com');
    expect(body).toContain('mailto:lethanhtrung.trungle@gmail.com');
  });

  test('links the index, sitemap, and trust pages', () => {
    expect(body).toContain('https://xirothedev.resonance.io.vn/llms.txt');
    expect(body).toContain('https://xirothedev.resonance.io.vn/sitemap.xml');
    expect(body).toContain('https://xirothedev.resonance.io.vn/about');
    expect(body).toContain('https://xirothedev.resonance.io.vn/contact');
    expect(body).toContain('https://xirothedev.resonance.io.vn/privacy');
  });
});

describe('notFoundMarkdown', () => {
  test('explains the error and links onward', () => {
    const body = notFoundMarkdown('/some-path-that-does-not-exist');
    expect(body).toContain('404');
    expect(body.length).toBeGreaterThan(20);
    expect(body).toContain('/some-path-that-does-not-exist');
    expect(body).toContain('https://xirothedev.resonance.io.vn/llms.txt');
    expect(body).toContain('https://xirothedev.resonance.io.vn/sitemap.xml');
  });

  test('cannot inject headings or links through the requested path', () => {
    const body = notFoundMarkdown('/x\n# hacked [click](https://evil.example)');
    const headings = body.split('\n').filter((line) => line.startsWith('# hacked'));
    expect(headings).toEqual([]);
    expect(body).not.toContain('[click](https://evil.example)');
  });
});

describe('KNOWN_PATHS', () => {
  test('isKnownPath normalizes trailing slashes', () => {
    expect(isKnownPath('/')).toBe(true);
    expect(isKnownPath('/about/')).toBe(true);
    expect(isKnownPath('/definitely-not-a-page')).toBe(false);
  });

  test('matches the registry, work catalog, and static routes', () => {
    const expected = [
      '/',
      '/lab',
      '/bookmarks',
      ...registrySlugs('../../src/content/registry.ts').map((slug) => `/${slug}`),
      ...registrySlugs('../../src/content/work-catalog.ts').map((slug) => `/work/${slug}`),
    ].sort();
    const actual: string[] = [...KNOWN_PATHS].sort();
    expect(actual).toEqual(expected);
  });
});

describe('single source of truth drift guards', () => {
  test('homeMarkdown renders the config summary and availability', () => {
    const body = homeMarkdown();
    expect(body).toContain(siteConfig.summary);
    expect(body).toContain(siteConfig.availability);
  });

  test('homeMarkdown lists every work entry from work-data', () => {
    const body = homeMarkdown();
    for (const entry of workEntriesData) {
      expect(body).toContain(entry.name);
      expect(body).toContain(entry.summary);
    }
  });

  test('every trust page path is a known path', () => {
    for (const page of siteConfig.trustPages) {
      expect(isKnownPath(page.path)).toBe(true);
    }
  });
});
