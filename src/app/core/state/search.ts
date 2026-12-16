/** What a search result points at; also the order the groups are shown in. */
export const SEARCH_KINDS = ['page', 'character', 'team', 'item', 'event'] as const;
export type SearchKind = (typeof SEARCH_KINDS)[number];

export interface SearchEntry {
  kind: SearchKind;
  /** Unique within its kind. */
  id: string;
  title: string;
  /** Second line: section, modes, quantity… */
  detail?: string;
  image?: string;
  /** Extra words that should find the entry (aliases, other language, traits). */
  keywords?: string[];
  /** Router path and query parameters to open. */
  link: string;
  query?: Record<string, string>;
  /** Breaks score ties: higher first (e.g. power, quantity). */
  weight?: number;
}

export interface SearchGroup {
  kind: SearchKind;
  entries: SearchEntry[];
}

/** Lower case, no accents, punctuation as spaces: "Spider-Man (Miles)" → "spider man miles". */
export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/**
 * How well `text` matches the normalised query (0 = not at all): whole text, start of the
 * text, every query word starting a word of the text, then plain containment.
 */
export function matchScore(text: string, query: string): number {
  const norm = normalizeSearch(text);
  if (!norm || !query) return 0;
  if (norm === query) return 100;
  if (norm.startsWith(query)) return 80;
  const words = norm.split(' ');
  const parts = query.split(' ');
  if (parts.every((p) => words.some((w) => w.startsWith(p)))) return 60;
  // One letter inside a word matches nearly everything.
  if (query.length < 2) return 0;
  if (norm.includes(query)) return 45;
  // "spiderman" for "spider man", "dd8" for "dd 8".
  if (norm.replace(/ /g, '').includes(query.replace(/ /g, ''))) return 40;
  return 0;
}

function scoreEntry(entry: SearchEntry, query: string): number {
  const title = matchScore(entry.title, query);
  if (title) return title;
  // Keywords count a little less than the name itself.
  const keyword = Math.max(0, ...(entry.keywords ?? []).map((k) => matchScore(k, query)));
  return keyword ? keyword - 15 : 0;
}

/**
 * The entries matching `query`, grouped by kind in `SEARCH_KINDS` order, best first,
 * at most `perKind` each. An empty query matches nothing.
 */
export function searchEntries(
  entries: readonly SearchEntry[],
  query: string,
  perKind = 6,
): SearchGroup[] {
  const q = normalizeSearch(query);
  if (!q) return [];
  const scored = new Map<SearchKind, { entry: SearchEntry; score: number }[]>();
  for (const entry of entries) {
    const score = scoreEntry(entry, q);
    if (!score) continue;
    const list = scored.get(entry.kind) ?? [];
    list.push({ entry, score });
    scored.set(entry.kind, list);
  }
  return SEARCH_KINDS.flatMap((kind) => {
    const list = scored.get(kind);
    if (!list) return [];
    list.sort(
      (a, b) =>
        b.score - a.score ||
        (b.entry.weight ?? 0) - (a.entry.weight ?? 0) ||
        a.entry.title.localeCompare(b.entry.title),
    );
    return [{ kind, entries: list.slice(0, perKind).map((x) => x.entry) }];
  });
}
