import { ASSEMBLIES } from '@content/raptor-3/assemblies';
import type { AssemblyId } from '@content/raptor-3/types';

/** Lower case, and plain digits for the subscripts in CH₄ and O₂. */
function fold(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{Mn}/gu, '');
}

const SEARCH_INDEX = ASSEMBLIES.map((assembly) => ({
  id: assembly.id,
  text: fold(`${assembly.name} ${assembly.short}`),
  components: assembly.components.map(({ id, name }) => ({ id, text: fold(name) })),
}));

/** Assemblies that match, each with its matching components. Returns null for an empty query. */
export function searchNotes(query: string): Map<AssemblyId, string[]> | null {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const matches = (text: string) => words.every((word) => text.includes(word));
  const results = new Map<AssemblyId, string[]>();
  for (const { id, text, components } of SEARCH_INDEX) {
    const hits = components.filter((component) => matches(component.text));
    if (hits.length || matches(text)) {
      results.set(
        id,
        hits.map((component) => component.id),
      );
    }
  }
  return results;
}
