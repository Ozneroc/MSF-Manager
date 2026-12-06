import {
  CHARACTER_SOURCES,
  CHARACTER_SOURCES_AS_OF,
  CharacterSource,
} from '../data/character-sources';
import { KNOWN_META_AS_OF } from '../data/known-meta';
import { WAR_META_AS_OF } from '../data/war-meta';
import { locale, t } from '../i18n/i18n';
import { localDate } from './sources';

/** Hand-maintained data older than this many days needs an update. */
export const STALE_DAYS = 14;

const MONTHS = [
  'gennaio',
  'febbraio',
  'marzo',
  'aprile',
  'maggio',
  'giugno',
  'luglio',
  'agosto',
  'settembre',
  'ottobre',
  'novembre',
  'dicembre',
];

export interface FreshnessItem {
  label: string;
  /** As written in the data ("12 novembre 2026"). */
  asOf: string;
  /** Days since then (undefined when the date cannot be read). */
  days?: number;
}

export interface DataFreshness {
  items: FreshnessItem[];
  /** Age of the oldest dataset in days. */
  oldest: number;
  stale: boolean;
  /** Sources past their estimated end that nothing says what follows ("verifica nel gioco"). */
  unsure: CharacterSource[];
  /** Sources past their end the app switched to a known status. */
  settled: CharacterSource[];
}

/** "12 novembre 2026" → "2026-11-12". */
export function parseAsOfDate(text: string): string | undefined {
  const m = /(\d{1,2})\s+(\p{L}+)\s+(\d{4})/u.exec(text);
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  if (!m || month < 0) return undefined;
  return `${m[3]}-${String(month + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}

/** A data "as of" date ("12 novembre 2026") in the active language. */
export function asOfLabel(text: string): string {
  const iso = parseAsOfDate(text);
  if (!iso) return t(text);
  return new Intl.DateTimeFormat(locale(), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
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
    ['Team dalla meta', KNOWN_META_AS_OF],
    ['Fonti dei personaggi', CHARACTER_SOURCES_AS_OF],
    ['Guerra', WAR_META_AS_OF],
  ],
): DataFreshness {
  const today = localDate(now);
  const items = dates.map(([label, asOf]) => {
    const iso = parseAsOfDate(asOf);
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
