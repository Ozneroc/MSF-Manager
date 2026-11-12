import {
  CHARACTER_SOURCES,
  CHARACTER_SOURCES_AS_OF,
  CharacterSource,
} from '../data/character-sources';
import { KNOWN_META_AS_OF } from '../data/known-meta';
import { WAR_META_AS_OF } from '../data/war-meta';
import { localDate } from './sources';

/** Hand-maintained data older than this many days needs an update. */
export const STALE_DAYS = 14;

const MONTHS = [
  'stycznia',
  'lutego',
  'marca',
  'kwietnia',
  'maja',
  'czerwca',
  'lipca',
  'sierpnia',
  'września',
  'października',
  'listopada',
  'grudnia',
];

export interface FreshnessItem {
  label: string;
  /** As written in the data ("12 listopada 2026"). */
  asOf: string;
  /** Days since then (undefined when the date cannot be read). */
  days?: number;
}

export interface DataFreshness {
  items: FreshnessItem[];
  /** Age of the oldest dataset in days. */
  oldest: number;
  stale: boolean;
  /** Sources past their estimated end that nothing says what follows ("sprawdź w grze"). */
  unsure: CharacterSource[];
  /** Sources past their end the app switched to a known status. */
  settled: CharacterSource[];
}

/** "12 listopada 2026" → "2026-11-12". */
export function polishDate(text: string): string | undefined {
  const m = /(\d{1,2})\s+(\p{L}+)\s+(\d{4})/u.exec(text);
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  if (!m || month < 0) return undefined;
  return `${m[3]}-${String(month + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}

function daysSince(iso: string, today: string): number {
  return Math.round((Date.parse(today) - Date.parse(iso)) / 86_400_000);
}

/**
 * How current the hand-maintained data is: the "as of" date of each dataset and the character
 * sources whose estimated window has passed.
 */
export function dataFreshness(
  now = new Date(),
  sources: CharacterSource[] = CHARACTER_SOURCES,
  dates: [string, string][] = [
    ['Drużyny z mety', KNOWN_META_AS_OF],
    ['Źródła postaci', CHARACTER_SOURCES_AS_OF],
    ['Wojna', WAR_META_AS_OF],
  ],
): DataFreshness {
  const today = localDate(now);
  const items = dates.map(([label, asOf]) => {
    const iso = polishDate(asOf);
    return { label, asOf, days: iso ? daysSince(iso, today) : undefined };
  });
  const oldest = Math.max(0, ...items.map((i) => i.days ?? 0));
  const overdue = sources.filter((s) => s.until && s.until < today);
  const settled = overdue.filter((s) => s.afterUntil && s.afterUntil !== 'expired');
  return {
    items,
    oldest,
    stale: oldest > STALE_DAYS,
    unsure: overdue.filter((s) => !settled.includes(s)),
    settled,
  };
}
