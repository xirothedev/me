import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { siteConfig } from '../lib/site-config';
import { getWorkPageData, workEntriesData, workPageDataList } from './work-data';

describe('work-data (canonical work list)', () => {
  test('has the four work pages with unique slugs', () => {
    const slugs = workPageDataList.map((entry) => entry.slug);
    expect(slugs).toEqual(['taxeasy', 'ecopick', 'xadaoxa', 'opencode-office-plugin']);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  test('every entry has the fields the list UI renders', () => {
    for (const entry of workEntriesData) {
      expect(entry.name.length).toBeGreaterThan(0);
      expect(entry.kind.length).toBeGreaterThan(0);
      expect(entry.summary.length).toBeGreaterThan(0);
      expect(entry.status.length).toBeGreaterThan(0);
      expect(entry.href.length).toBeGreaterThan(0);
    }
  });

  test('work page hrefs follow the /work/<slug> pattern', () => {
    for (const entry of workPageDataList) {
      const listEntry = workEntriesData.find((candidate) => candidate.name === entry.name);
      expect(listEntry?.href).toBe(`/work/${entry.slug}`);
    }
  });

  test('external links are derived from site-config', () => {
    const agentSkills = workEntriesData.find((entry) => entry.name === 'Agent Skills');
    expect(agentSkills?.href).toBe(`${siteConfig.socials.github}/agent-skills`);
  });

  test('getWorkPageData returns undefined for unknown slugs', () => {
    expect(getWorkPageData('no-such-work') ?? null).toBeNull();
  });

  test('the MDX catalog builds its entries from this data', () => {
    const catalog = readFileSync(join(import.meta.dir, 'work-catalog.ts'), 'utf8');
    expect(catalog).toContain("from './work-data'");
  });
});
