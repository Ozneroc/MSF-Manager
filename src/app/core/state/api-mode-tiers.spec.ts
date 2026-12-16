import { ModeTier } from '../data/mode-requirements';
import { EventChallenge, RaidInfo, RosterEntry } from '../models';
import { ddTiers, episodicTiers, mergeModeTiers, raidTiers, towerTiers } from './api-mode-tiers';
import { checkTier } from './tier-check';

const hero = { id: 'Hero', name: 'Hero' };

const dd: RaidInfo = {
  id: 'DD8',
  name: 'Dark Dimension VIII',
  rooms: {
    X1: {
      name: 'Nodo 1',
      requirements: { anyCharacterFilters: [{ anyTraits: [hero], gearTier: 17 }] },
    },
    X2: {
      name: 'Nodo 2',
      requirements: { anyCharacterFilters: [{ anyTraits: [hero], gearTier: 17 }] },
    },
    X3: {
      name: 'Nodo 3',
      isBoss: true,
      requirements: [null, { anyCharacterFilters: [{ gearTier: 18 }] }],
    },
    X4: { name: 'Nodo 4' },
  },
};

const manual = (id: string, mode: string): ModeTier => ({
  id,
  mode,
  name: id,
  count: 5,
  min: {},
  confidence: 'STIMA',
  source: '',
});

const entry = (id: string, traits: string[], gearTier: number): RosterEntry =>
  ({
    id,
    name: id,
    unlocked: true,
    power: gearTier * 10,
    level: 90,
    gearTier,
    yellowStars: 7,
    redStars: 5,
    diamonds: 0,
    iso: { level: 0 },
    traits: traits.map((t) => ({ id: t, name: t })),
    traitKeys: traits.map((t) => t.toLowerCase()),
  }) as RosterEntry;

describe('api mode tiers', () => {
  it('groups Dark Dimension nodes that ask the same, using the hardest difficulty', () => {
    const tiers = ddTiers([dd]);
    expect(tiers.map((x) => x.name)).toEqual(['Nodo 1, Nodo 2', 'Nodo 3 (boss)']);
    expect(tiers[1].filters).toEqual([{ gearTier: 18 }]);
    expect(tiers[0].mode).toBe('Dark Dimension VIII');
  });

  it('turns each raid difficulty with requirements into a tier', () => {
    const tiers = raidTiers([
      {
        id: 'R',
        name: 'Annihilation',
        difficulties: {
          '2': { requirements: { anyCharacterFilters: [{ gearTier: 15 }] } },
          '1': {},
        },
      },
    ]);
    expect(tiers.map((x) => [x.mode, x.name])).toEqual([['Annihilation', 'D2']]);
  });

  it('replaces the researched tiers only where the API has data', () => {
    const list = [manual('dd5', 'Dark Dimension'), manual('d3', 'Raid'), manual('b', 'Breaker')];
    expect(mergeModeTiers(list, [dd], []).map((x) => x.id)).toEqual(['DD8:0', 'DD8:1', 'd3', 'b']);
    expect(mergeModeTiers(list, [], []).map((x) => x.id)).toEqual(['dd5', 'd3', 'b']);
  });

  it('checks API filters for traits and minimums', () => {
    const [node] = ddTiers([dd]);
    const s = checkTier(node, [
      entry('A', ['Hero'], 17),
      entry('B', ['Hero'], 15),
      entry('C', [], 19),
    ]);
    expect(s.ready.map((e) => e.id)).toEqual(['A']);
    expect(s.toFarm.map((x) => [x.entry.id, x.gaps])).toEqual([
      ['B', [{ kind: 'gearTier', from: 15, to: 17 }]],
    ]);
  });

  it('reads Survival Tower floors like Dark Dimension nodes, without the DD note', () => {
    const [floor] = towerTiers([{ ...dd, id: 'ST', name: 'Tower' }]);
    expect(floor.mode).toBe('Tower');
    expect(floor.note).toBeUndefined();
    expect(floor.source).toBe('/game/v1/survivalTowers');
  });
});

describe('episodicTiers', () => {
  const req = (gearTier?: number) => ({
    maxCharacters: 5,
    anyCharacterFilters: [{ anyTraits: [hero], gearTier }],
  });
  const challenge = (chapters: EventChallenge['episodic']['chapters']): EventChallenge => ({
    event: { id: 'e1', name: 'Old Man Logan Trials', startTime: 0, endTime: 1 },
    episodic: { id: 'OML', chapters },
  });

  it('groups the missions of one chapter that ask the same, by their names', () => {
    const tiers = episodicTiers([
      challenge({
        '1': {
          tiers: {
            '1': { name: 'Missione 1' },
            '2': { name: 'Missione 2', requirements: req() },
            '3': { name: 'Missione 3', requirements: req() },
          },
        },
      }),
    ]);
    expect(tiers.map((x) => [x.mode, x.name])).toEqual([
      ['Old Man Logan Trials', 'Missione 2, Missione 3'],
    ]);
    expect(tiers[0].source).toBe('/game/v1/episodics');
  });

  it('names nodes difficulty-mission across chapters and falls back to chapter requirements', () => {
    const tiers = episodicTiers([
      challenge({
        '8': { requirements: req(15), tiers: { '2': {} } },
        '9': { tiers: { '2': { requirements: req(16) } } },
      }),
    ]);
    expect(tiers.map((x) => x.name)).toEqual(['8-2', '9-2']);
    expect(tiers[0].note).toBeTruthy();
  });
});
