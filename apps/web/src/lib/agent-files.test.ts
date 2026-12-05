import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

function read(relativePath: string): string {
  return readFileSync(join(import.meta.dir, relativePath), 'utf8');
}

function pageBody(slug: string): string {
  const source = read(`../../content/pages/${slug}.mdx`);
  const body = source.slice(source.indexOf('};') + 2);
  return body
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('public/llms.txt', () => {
  const llms = read('../../public/llms.txt');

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
    expect(llms).toContain('https://xirothedev.resonance.io.vn/sitemap.xml');
  });

  test('links the trust pages', () => {
    expect(llms).toContain('https://xirothedev.resonance.io.vn/about');
    expect(llms).toContain('https://xirothedev.resonance.io.vn/contact');
    expect(llms).toContain('https://xirothedev.resonance.io.vn/privacy');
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
  }

  test('/contact and /privacy expose the contact email', () => {
    expect(pageBody('contact')).toContain('lethanhtrung.trungle@gmail.com');
    expect(pageBody('privacy')).toContain('lethanhtrung.trungle@gmail.com');
  });

  test('/about names the person and the work', () => {
    const body = pageBody('about');
    expect(body).toContain('Lê Thành Trung');
    expect(body).toContain('TaxEasy');
  });
});
