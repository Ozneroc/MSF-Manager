import { KnownTeam } from '../data/known-meta';
import { RosterEntry } from '../models';
import { characterSquads } from './character-squads';

const entry = (id: string, traits: string[] = [], power = 100): RosterEntry =>
  ({
    id,
    name: id,
    unlocked: true,
    power,
    level: 90,
    gearTier: 16,
    yellowStars: 7,
    redStars: 5,
    diamonds: 0,
    iso: { level: 0 },
    traits: traits.map((t) => ({ id: t, name: t })),
    traitKeys: traits.map((t) => t.toLowerCase()),
  }) as RosterEntry;

describe('characterSquads', () => {
  const roster = [
    entry('A', ['Hydra'], 500),
    entry('B', ['Hydra'], 400),
    entry('C', ['Hydra'], 300),
    entry('D', [], 200),
  ];

  it('lists meta teams naming the character, with its teammates', () => {
    const known: KnownTeam[] = [
      { name: 'Alpha', modes: ['arena'], members: ['A', 'D'], source: '' },
    ];
    const squads = characterSquads({ entry: roster[0], roster, known: [...known] });
    const meta = squads.find((s) => s.kind === 'meta');
    expect(meta?.mates.map((m) => [m.id, m.self])).toEqual([
      ['A', true],
      ['D', false],
    ]);
  });

  it('builds the team of each team trait around the character', () => {
    const squads = characterSquads({ entry: roster[2], roster, known: [] });
    const trait = squads.find((s) => s.kind === 'trait');
    expect(trait?.name).toBe('Hydra');
    expect(trait?.mates.map((m) => m.id)).toEqual(['C', 'A', 'B']);
  });

  it('finds the saved squads holding the character', () => {
    const squads = characterSquads({
      entry: roster[3],
      roster,
      known: [],
      saved: { war: [['A', 'D'], ['B']] },
    });
    expect(squads.filter((s) => s.kind === 'saved').map((s) => s.mates.length)).toEqual([2]);
  });
});
