import { siteConfig } from '../lib/site-config';

/**
 * Canonical work list data — the single source of truth for work names,
 * kinds, summaries, statuses, and links.
 *
 * Pure data only (no MDX/React imports) so lightweight consumers such as
 * the proxy Markdown generator and the llms.txt builder can import it
 * without pulling page components into their bundles. The MDX-backed
 * catalog in work-catalog.ts builds its entries from this data.
 */
export interface WorkPageData {
  slug: string;
  name: string;
  kind: string;
  summary: string;
  status: string;
}

export const workPageDataList: WorkPageData[] = [
  {
    slug: 'taxeasy',
    name: 'TaxEasy',
    kind: 'Tax management SaaS',
    summary:
      'Receipt and invoice ingestion, OCR extraction, anomaly detection, and observability for tax agents.',
    status: 'Private · 309 PRs merged',
  },
  {
    slug: 'ecopick',
    name: 'Ecopick',
    kind: 'Marketplace and tournaments',
    summary:
      'A support assistant, product matcher, and refund gate on a state-machine marketplace engine.',
    status: 'Private · 352 PRs merged',
  },
  {
    slug: 'xadaoxa',
    name: 'XaDaoXa',
    kind: 'Government e-services',
    summary: 'A Zalo MiniApp for citizens and a staff CMS for commune officials.',
    status: 'Live for citizens · 203 PRs merged',
  },
  {
    slug: 'opencode-office-plugin',
    name: 'OpenCode Office Plugin',
    kind: 'OpenCode plugin',
    summary:
      'Draft-first Office document automation for OpenCode: read, edit, review, and convert DOCX, XLSX, PPTX, PDF, and images through one safe tool.',
    status: 'Open source',
  },
];

const WORK_PAGE_DATA_BY_SLUG = new Map(workPageDataList.map((entry) => [entry.slug, entry]));

export function getWorkPageData(slug: string): WorkPageData | undefined {
  return WORK_PAGE_DATA_BY_SLUG.get(slug);
}

export interface WorkEntryData {
  name: string;
  kind: string;
  summary: string;
  status: string;
  href: string;
}

export const workEntriesData: WorkEntryData[] = [
  ...workPageDataList.map((entry) => ({
    name: entry.name,
    kind: entry.kind,
    summary: entry.summary,
    status: entry.status,
    href: `/work/${entry.slug}`,
  })),
  {
    name: 'Hospital AI Assistant',
    kind: 'Clinical document retrieval',
    summary: 'Local models and self-hosted RAGFlow inside a provincial hospital network.',
    status: 'In pilot · Case study',
    href: '/hospital',
  },
  {
    name: 'Agent Skills',
    kind: 'Open source',
    summary: 'NestJS rules for security, validation, architecture, and testing.',
    status: 'Open source',
    href: `${siteConfig.socials.github}/agent-skills`,
  },
];
