import { RosterEntry } from '../../core/models';
import { NextStar } from '../../core/state/farming-calc';

export type RosterSort = 'power' | 'name' | 'stars' | 'gear' | 'level' | 'shards';

export interface RosterFilters {
  search: string;
  traitId: string;
  minYellow: number;
  minGear: number;
  favoritesOnly: boolean;
  showLocked: boolean;
  sort: RosterSort;
}

export const DEFAULT_FILTERS: RosterFilters = {
  search: '',
  traitId: '',
  minYellow: 0,
  minGear: 0,
  favoritesOnly: false,
  showLocked: true,
  sort: 'power',
};

type Comparator = (a: RosterEntry, b: RosterEntry) => number;

const COMPARATORS: Record<Exclude<RosterSort, 'shards'>, Comparator> = {
  power: (a, b) => b.power - a.power,
  name: (a, b) => a.name.localeCompare(b.name),
  stars: (a, b) =>
    b.yellowStars - a.yellowStars ||
    b.redStars + b.diamonds - (a.redStars + a.diamonds) ||
    b.power - a.power,
  gear: (a, b) => b.gearTier - a.gearTier || b.power - a.power,
  level: (a, b) => b.level - a.level || b.power - a.power,
};

/**
 * Closest to the next star (or the unlock) first: ready ones, then by the share of shards
 * owned, then by the fewest missing; characters with no star left to earn go last.
 */
function byShards(next: ReadonlyMap<string, NextStar>): Comparator {
  const share = (n: NextStar) => Math.min(1, n.owned / n.needed);
  return (a, b) => {
    const na = next.get(a.id);
    const nb = next.get(b.id);
    if (!na || !nb) return Number(!!nb) - Number(!!na) || b.power - a.power;
    return (
      share(nb) - share(na) || na.needed - na.owned - (nb.needed - nb.owned) || b.power - a.power
    );
  };
}

/**
 * Pure filter + sort. Locked characters go last, except when sorting by shards, where an
 * unlock counts like any other next star.
 */
export function filterRoster(
  entries: RosterEntry[],
  f: RosterFilters,
  next: ReadonlyMap<string, NextStar> = new Map(),
): RosterEntry[] {
  const compare = f.sort === 'shards' ? byShards(next) : COMPARATORS[f.sort];
  const lockedLast = f.sort !== 'shards';
  const search = f.search.trim().toLowerCase();
  return entries
    .filter((e) => f.showLocked || e.unlocked)
    .filter((e) => !search || e.name.toLowerCase().includes(search))
    .filter((e) => !f.traitId || e.traits.some((t) => t.id === f.traitId))
    .filter((e) => !e.unlocked || e.yellowStars >= f.minYellow)
    .filter((e) => !e.unlocked || e.gearTier >= f.minGear)
    .filter((e) => !f.favoritesOnly || e.favorite)
    .sort((a, b) => (lockedLast ? Number(b.unlocked) - Number(a.unlocked) : 0) || compare(a, b));
}
