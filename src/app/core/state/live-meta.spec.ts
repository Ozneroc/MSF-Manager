import { KnownTeam } from '../data/known-meta';
import { RosterEntry } from '../models';
import { liveMeta } from './live-meta';
import { MetaTeam } from './teams-calc';

const entry = (id: string, traits: string[] = []): RosterEntry =>
  ({
    id,
    name: id,
    unlocked: true,
    power: 100,
    traits: traits.map((t) => ({ id: t, name: t })),
    traitKeys: traits.map((t) => t.toLowerCase()),
  }) as unknown as RosterEntry;

const squad = (members: string[], popularity: number): MetaTeam => ({
  key: [...members].sort().join('|'),
  members,
  popularity,
  share: 0,
});

describe('liveMeta', () => {
  const roster = [
    ...['A1', 'A2', 'A3', 'A4', 'A5'].map((id) => entry(id)),
    ...['B1', 'B2', 'B3', 'B4', 'B5'].map((id) => entry(id)),
    ...['X1', 'X2', 'X3', 'X4', 'X5'].map((id) => entry(id, ['Hydra'])),
  ];
  const known: KnownTeam[] = [
    {
      name: 'Alpha',
      modes: ['raids'],
      tier: 'B',
      members: ['A1', 'A2', 'A3', 'A4', 'A5'],
      source: '',
    },
    {
      name: 'Beta',
      modes: ['raids'],
      tier: 'S',
      members: ['B1', 'B2', 'B3', 'B4', 'B5'],
      source: '',
    },
  ];

  it('keeps the research when the API has no analysis', () => {
    expect(liveMeta(known, {}, roster)).toBe(known);
  });

  it('raises popular teams, lowers unused ones and adds unknown popular squads', () => {
    const teams = liveMeta(
      known,
      {
        raids: [
          squad(['A2', 'A1', 'A3', 'A4', 'A5'], 900),
          squad(['X1', 'X2', 'X3', 'X4', 'X5'], 500),
        ],
      },
      roster,
    );
    const alpha = teams.find((t) => t.name === 'Alpha')!;
    const beta = teams.find((t) => t.name === 'Beta')!;
    expect(alpha.strength).toBeCloseTo(0.75);
    expect(alpha.popular).toEqual([{ tab: 'raids', rank: 0 }]);
    expect(beta.strength).toBeCloseTo(0.65);
    const fresh = teams.find((t) => t.origin === 'api');
    expect(fresh?.name).toBe('Hydra');
    expect(fresh?.modes).toEqual(['raids']);
    expect(fresh?.tier).toBe('A');
  });
});
