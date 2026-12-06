import type { ComponentType } from 'react';
import TaxEasy, { meta as taxEasyMeta } from '@content/work/taxeasy.mdx';
import Ecopick, { meta as ecopickMeta } from '@content/work/ecopick.mdx';
import XaDaoXa, { meta as xadaoxaMeta } from '@content/work/xadaoxa.mdx';
import OpenCodeOfficePlugin, {
  meta as openCodeOfficePluginMeta,
} from '@content/work/opencode-office-plugin.mdx';
import { contentMetaSchema, type ContentMeta } from './schema';
import { getWorkPageData, workEntriesData } from './work-data';

interface WorkPageSource {
  slug: string;
  meta: unknown;
  Content: ComponentType;
}

export interface WorkPageEntry {
  slug: string;
  meta: ContentMeta;
  Content: ComponentType;
  status: string;
  listEntry: WorkPageListEntry;
}

interface WorkListEntryBase {
  name: string;
  kind: string;
  summary: string;
  status: string;
}

export interface WorkPageListEntry extends WorkListEntryBase {
  type: 'page';
  slug: string;
  href: `/work/${string}`;
}

export interface InternalWorkListEntry extends WorkListEntryBase {
  type: 'internal';
  href: string;
}

export interface ExternalWorkListEntry extends WorkListEntryBase {
  type: 'external';
  href: string;
}

export type WorkListEntry = WorkPageListEntry | InternalWorkListEntry | ExternalWorkListEntry;

const PAGE_SOURCES: WorkPageSource[] = [
  { slug: 'taxeasy', meta: taxEasyMeta, Content: TaxEasy },
  { slug: 'ecopick', meta: ecopickMeta, Content: Ecopick },
  { slug: 'xadaoxa', meta: xadaoxaMeta, Content: XaDaoXa },
  {
    slug: 'opencode-office-plugin',
    meta: openCodeOfficePluginMeta,
    Content: OpenCodeOfficePlugin,
  },
];

function parseWorkPage(source: WorkPageSource): WorkPageEntry {
  const data = getWorkPageData(source.slug);
  if (!data) {
    throw new Error(
      `Missing work data for slug "${source.slug}". Add it to src/content/work-data.ts.`,
    );
  }
  const meta = contentMetaSchema.parse(source.meta);
  const listEntry: WorkPageListEntry = {
    type: 'page',
    name: data.name,
    slug: data.slug,
    kind: data.kind,
    summary: data.summary,
    status: data.status,
    href: `/work/${data.slug}`,
  };

  return {
    slug: source.slug,
    meta,
    Content: source.Content,
    status: data.status,
    listEntry,
  };
}

export const workPages: WorkPageEntry[] = PAGE_SOURCES.map(parseWorkPage);

const WORK_PAGES_BY_SLUG = new Map(workPages.map((entry) => [entry.slug, entry]));

export const workPageSlugs = workPages.map((entry) => entry.slug);

export function getWorkPage(slug: string): WorkPageEntry | undefined {
  return WORK_PAGES_BY_SLUG.get(slug);
}

export const workEntries: WorkListEntry[] = workEntriesData.map((entry) => {
  const base = {
    name: entry.name,
    kind: entry.kind,
    summary: entry.summary,
    status: entry.status,
  };
  if (entry.href.startsWith('/work/')) {
    return {
      ...base,
      type: 'page',
      slug: entry.href.slice('/work/'.length),
      href: entry.href as `/work/${string}`,
    } satisfies WorkPageListEntry;
  }
  if (entry.href.startsWith('/')) {
    return {
      ...base,
      type: 'internal',
      href: entry.href,
    } satisfies InternalWorkListEntry;
  }
  return {
    ...base,
    type: 'external',
    href: entry.href,
  } satisfies ExternalWorkListEntry;
});
