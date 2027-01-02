import { ASSEMBLIES, ASSEMBLY_IDS, getAssembly, isAssemblyId } from '@content/raptor-3/assemblies';
import type { AssemblyId } from '@content/raptor-3/types';

export const REFERENCE_PAGES = [
  {
    id: 'materials',
    name: 'Materials and superalloys',
    short: 'Who said what, when, and about which part',
  },
  {
    id: 'not-modeled',
    name: 'Parts not in the model',
    short: 'Known parts without enough public evidence to model',
  },
] as const;

export type ReferencePageId = (typeof REFERENCE_PAGES)[number]['id'];
/** An article in the reading area: one assembly, or a reference page. */
export type PageId = AssemblyId | ReferencePageId;
/** Opens an article, or one component in it. */
export type OpenPage = (page: PageId, component?: string | null) => void;

export const PAGE_IDS: PageId[] = [...ASSEMBLY_IDS, ...REFERENCE_PAGES.map((page) => page.id)];
export const FIRST_ASSEMBLY = ASSEMBLIES[0];

const PAGE_ID_SET: ReadonlySet<string> = new Set(PAGE_IDS);

export function isPageId(value: string): value is PageId {
  return PAGE_ID_SET.has(value);
}

export function pageName(page: PageId): string {
  if (isAssemblyId(page)) return getAssembly(page).name;
  return REFERENCE_PAGES.find((reference) => reference.id === page)?.name ?? page;
}
