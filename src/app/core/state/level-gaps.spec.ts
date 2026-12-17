import { LevelXp } from '../models';
import { bestModule, gearPieces, levelGaps, ownedModuleXp, xpBetween } from './level-gaps';
import { buildRoster } from './roster.mapper';

const totals = [null, 0, 100, 300, 600, 1000];
const costs: LevelXp['costs'] = [
  { xpReward: 50, cost: [{ item: 'GOLD', quantity: 315 }, { item: 'L1' }] },
  {
    xpReward: 200,
    cost: [
      { item: { id: 'L2', name: 'L2 Module' }, quantity: 1 },
      { item: 'GOLD', quantity: 1250 },
    ],
  },
];
const slots = (on: number) => Array.from({ length: 6 }, (_, i) => i < on);
const entries = buildRoster(
  ['A', 'B', 'C', 'D', 'L'].map((id) => ({ id, name: id })),
  [
    { id: 'A', level: 5, gearTier: 12, gearSlots: slots(0), power: 9 },
    { id: 'B', level: 1, gearTier: 10, gearSlots: slots(2), power: 5 },
    { id: 'C', level: 3, gearTier: 9, gearSlots: slots(6), power: 1 },
    { id: 'D', level: 4, gearTier: 11, gearSlots: slots(5), power: 2 },
  ],
);

describe('xpBetween', () => {
  it('subtracts the totals, 0 when already there, undefined off the table', () => {
    expect(xpBetween(totals, 2, 4)).toBe(500);
    expect(xpBetween(totals, 4, 2)).toBe(0);
    expect(xpBetween(totals, 4, 9)).toBeUndefined();
    expect(xpBetween(undefined, 1, 2)).toBeUndefined();
  });
});

describe('training modules', () => {
  it('counts in the module worth most XP, with its gold', () => {
    expect(bestModule(costs)).toEqual({
      id: 'L2',
      name: 'L2 Module',
      xp: 200,
      fee: { id: 'GOLD', quantity: 1250 },
    });
    expect(bestModule([])).toBeUndefined();
    expect(bestModule([{ xpReward: 5, cost: [] }])).toBeUndefined();
  });

  it('adds up the modules owned of every kind, not the gold', () => {
    const inventory = new Map([
      ['L1', 4],
      ['L2', 3],
      ['GOLD', 1_000_000],
    ]);
    expect(ownedModuleXp(costs, inventory)).toBe(800);
    expect(ownedModuleXp(undefined, inventory)).toBe(0);
  });
});

describe('gearPieces', () => {
  it('counts six slots per tier less those already filled', () => {
    expect(
      gearPieces(
        entries.find((e) => e.id === 'B')!,
        12,
      ),
    ).toBe(10);
    expect(
      gearPieces(
        entries.find((e) => e.id === 'D')!,
        12,
      ),
    ).toBe(1);
    expect(
      gearPieces(
        entries.find((e) => e.id === 'D')!,
        11,
      ),
    ).toBe(0);
  });
});

describe('levelGaps', () => {
  it('puts the closest first, the done last, and leaves locked characters out', () => {
    const gaps = levelGaps(entries, { level: 4, gear: 12 }, { totals, costs });
    expect(gaps.map((g) => [g.entry.id, g.levels, g.xp, g.modules, g.tiers, g.pieces])).toEqual([
      ['D', 0, 0, 0, 1, 1],
      ['C', 1, 300, 2, 3, 12],
      ['B', 3, 600, 3, 2, 10],
      ['A', 0, 0, 0, 0, 0],
    ]);
  });

  it('still counts levels and pieces without the XP tables', () => {
    const [first] = levelGaps(entries, { level: 5, gear: 11 }, {});
    expect(first).toMatchObject({ levels: 1, xp: undefined, modules: undefined });
  });
});
