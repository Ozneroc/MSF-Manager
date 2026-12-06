import { RosterEntry } from '../../core/models';
import { buildRoster } from '../../core/state/roster.mapper';
import { DEFAULT_FILTERS, filterRoster } from './roster-filter';

const entries = buildRoster(
  [
    { id: 'A', name: 'Alpha', traits: ['Hero', 'Mutant'] },
    { id: 'B', name: 'Beta', traits: ['Villain'] },
    { id: 'C', name: 'Gamma', traits: ['Hero'] },
    { id: 'L', name: 'Locked', traits: ['Hero'] },
  ],
  [
    { id: 'A', level: 90, activeYellow: 7, gearTier: 19, power: 500, favorite: true },
    { id: 'B', level: 70, activeYellow: 5, gearTier: 13, power: 900 },
    { id: 'C', level: 80, activeYellow: 6, gearTier: 16, power: 100 },
  ],
);

const ids = (list: { id: string }[]) => list.map((e) => e.id);

describe('filterRoster', () => {
  it('sorts by power with locked characters last', () => {
    expect(ids(filterRoster(entries, DEFAULT_FILTERS))).toEqual(['B', 'A', 'C', 'L']);
  });

  it('filters by trait, stars, gear and favorites', () => {
    expect(
      ids(filterRoster(entries, { ...DEFAULT_FILTERS, traitId: 'Hero', showLocked: false })),
    ).toEqual(['A', 'C']);
    expect(
      ids(filterRoster(entries, { ...DEFAULT_FILTERS, minYellow: 6, showLocked: false })),
    ).toEqual(['A', 'C']);
    expect(
      ids(filterRoster(entries, { ...DEFAULT_FILTERS, minGear: 17, showLocked: false })),
    ).toEqual(['A']);
    expect(ids(filterRoster(entries, { ...DEFAULT_FILTERS, favoritesOnly: true }))).toEqual(['A']);
  });

  it('searches by name case-insensitively', () => {
    expect(ids(filterRoster(entries, { ...DEFAULT_FILTERS, search: 'GAM' }))).toEqual(['C']);
  });

  it('sorts by name', () => {
    expect(
      ids(filterRoster(entries, { ...DEFAULT_FILTERS, sort: 'name', showLocked: false })),
    ).toEqual(['A', 'B', 'C']);
  });
});

describe('filterRoster by shards', () => {
  const e = (id: string, unlocked = true, power = 100) =>
    ({
      id,
      name: id,
      unlocked,
      power,
      traits: [],
      yellowStars: 3,
      gearTier: 10,
      favorite: false,
    }) as unknown as RosterEntry;
  const next = new Map([
    ['half', { stars: 4, needed: 100, owned: 50, ready: false }],
    ['ready', { stars: 4, needed: 100, owned: 120, ready: true }],
    ['locked', { stars: 3, needed: 50, owned: 40, ready: false }],
  ]);

  it('puts ready ones first, then the closest, unlocks included, and max-star ones last', () => {
    const list = [e('max', true, 999), e('half'), e('locked', false), e('ready')];
    const ids = filterRoster(list, { ...DEFAULT_FILTERS, sort: 'shards' }, next).map((x) => x.id);
    expect(ids).toEqual(['ready', 'locked', 'half', 'max']);
  });
});
