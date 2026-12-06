import { RosterEntry } from '../models';
import { traitKey } from './roster.mapper';

/** One bar of a chart. */
export interface BarDatum {
  key: string;
  label: string;
  value: number;
  /** Second line of the tooltip and the table (e.g. "12 characters"). */
  detail?: string;
  link?: string[];
}

export const ORIGINS = ['Bio', 'Mutant', 'Mystic', 'Skill', 'Tech'] as const;

/** The strongest unlocked characters, strongest first. */
export function powerTop(roster: RosterEntry[], n: number): BarDatum[] {
  return roster
    .filter((e) => e.unlocked)
    .sort((a, b) => b.power - a.power)
    .slice(0, n)
    .map((e) => ({ key: e.id, label: e.name, value: e.power, link: ['/roster', e.id] }));
}

/** Total power and count of unlocked characters per origin, in the game's origin order. */
export function powerByOrigin(
  roster: RosterEntry[],
): { origin: string; power: number; count: number }[] {
  return ORIGINS.map((origin) => {
    const key = traitKey(origin);
    const members = roster.filter((e) => e.unlocked && e.traitKeys.includes(key));
    return {
      origin,
      power: members.reduce((sum, e) => sum + e.power, 0),
      count: members.length,
    };
  });
}

/**
 * How many unlocked characters sit at each value from `from` to `to` (both included); values
 * outside the range count at its nearest end.
 */
export function histogram(
  roster: RosterEntry[],
  value: (e: RosterEntry) => number,
  from: number,
  to: number,
): { at: number; count: number }[] {
  const counts = new Map<number, number>();
  for (const e of roster) {
    if (!e.unlocked) continue;
    const at = Math.min(to, Math.max(from, value(e)));
    counts.set(at, (counts.get(at) ?? 0) + 1);
  }
  return Array.from({ length: to - from + 1 }, (_, i) => ({
    at: from + i,
    count: counts.get(from + i) ?? 0,
  }));
}

/** The gear range worth showing: from the lowest owned tier to the highest. */
export function gearRange(roster: RosterEntry[]): [number, number] {
  const tiers = roster.filter((e) => e.unlocked).map((e) => e.gearTier);
  return tiers.length ? [Math.min(...tiers), Math.max(...tiers)] : [1, 1];
}
