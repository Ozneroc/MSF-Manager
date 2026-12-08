import { ModeTier } from '../data/mode-requirements';
import { RosterEntry } from '../models';
import { checkTier, isoLabel } from './tier-check';

const entry = (id: string, extra: Partial<RosterEntry> = {}): RosterEntry =>
  ({
    id,
    name: id,
    unlocked: true,
    power: 100,
    level: 90,
    gearTier: 16,
    yellowStars: 7,
    redStars: 5,
    diamonds: 0,
    iso: { active: 'striker', level: 8 },
    traits: [],
    traitKeys: [],
    ...extra,
  }) as RosterEntry;

const tier = (extra: Partial<ModeTier>): ModeTier => ({
  id: 't',
  mode: 'M',
  name: 'T',
  count: 3,
  min: {},
  confidence: 'OFF',
  source: '',
  ...extra,
});

describe('checkTier', () => {
  it('fills the missing places with the cheapest characters', () => {
    const roster = [
      entry('ready'),
      entry('one', { gearTier: 15 }),
      entry('three', { gearTier: 13 }),
      entry('locked', { unlocked: false }),
    ];
    const s = checkTier(tier({ min: { gearTier: 16 } }), roster);
    expect(s.ready.map((e) => e.id)).toEqual(['ready']);
    expect(s.toFarm.map((c) => c.entry.id)).toEqual(['one', 'three']);
    expect(s.totals.gearTier).toBe(4);
  });

  it('keeps team members together in a squad', () => {
    const team = (id: string, power: number) =>
      entry(id, { power, traits: [{ id: 'Hydra', name: 'Hydra' }], traitKeys: ['hydra'] });
    const roster = [
      entry('solo1', { power: 900 }),
      entry('solo2', { power: 800 }),
      team('h1', 100),
      team('h2', 100),
      team('h3', 100),
    ];
    const s = checkTier(tier({ count: 5 }), roster);
    expect(s.squads[0].name).toBe('Hydra');
    expect(s.squads[0].slots.map((x) => x?.entry.id)).toEqual(['h1', 'h2', 'h3', 'solo1', 'solo2']);
  });

  it('leaves empty places when the roster runs out', () => {
    const s = checkTier(tier({ count: 7 }), [entry('a'), entry('b')]);
    expect(s.squads.map((q) => q.slots.length)).toEqual([5, 2]);
    expect(s.squads.flatMap((q) => q.slots).filter((x) => !x).length).toBe(5);
  });

  it('keeps to the traits the tier asks for', () => {
    const roster = [entry('a', { traitKeys: ['ironraider'] }), entry('b')];
    const s = checkTier(tier({ anyTraits: ['Iron Raiders'] }), roster);
    expect(s.ready.map((e) => e.id)).toEqual(['a']);
    expect(s.fitting).toBe(1);
  });

  it('reads ISO levels on the cumulative scale', () => {
    expect(isoLabel(13)).toBe('viola L3');
    expect(isoLabel(8)).toBe('blu L3');
    expect(isoLabel(16)).toBe('arancione L1');
  });
});
