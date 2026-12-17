import { buildRoster } from './roster.mapper';
import { levelGaps, xpBetween, xpInInventory } from './level-gaps';

const totals = [null, 0, 100, 300, 600, 1000];

describe('xpBetween', () => {
  it('subtracts the totals, 0 when already there, undefined off the table', () => {
    expect(xpBetween(totals, 2, 4)).toBe(500);
    expect(xpBetween(totals, 4, 2)).toBe(0);
    expect(xpBetween(totals, 4, 9)).toBeUndefined();
    expect(xpBetween(undefined, 1, 2)).toBeUndefined();
  });
});

describe('levelGaps', () => {
  it('puts the closest first, the reached last, and leaves locked characters out', () => {
    const entries = buildRoster(
      ['A', 'B', 'C', 'L'].map((id) => ({ id, name: id })),
      [
        { id: 'A', level: 5, power: 9 },
        { id: 'B', level: 1, power: 5 },
        { id: 'C', level: 3, power: 1 },
      ],
    );
    expect(levelGaps(entries, 4, totals).map((g) => [g.entry.id, g.levels, g.xp])).toEqual([
      ['C', 1, 300],
      ['B', 3, 600],
      ['A', 0, 0],
    ]);
  });
});

describe('xpInInventory', () => {
  const costs = [
    { xpReward: 10, cost: [{ item: 'SMALL' }, { item: 'GOLD', quantity: 5 }] },
    { xpReward: 100, cost: [{ item: 'BIG' }, { item: 'GOLD', quantity: 50 }] },
  ];

  it('spends the shared gold once, best modules first', () => {
    const inventory = new Map([
      ['SMALL', 10],
      ['BIG', 1],
      ['GOLD', 75],
    ]);
    // BIG takes 50 gold, the 25 left pay for five SMALL.
    expect(xpInInventory(costs, inventory)).toBe(150);
  });

  it('is 0 without modules, gold or known costs', () => {
    expect(xpInInventory(costs, new Map([['SMALL', 10]]))).toBe(0);
    expect(xpInInventory(undefined, new Map([['SMALL', 10]]))).toBe(0);
    expect(xpInInventory([{ xpReward: 5, cost: [] }], new Map())).toBe(0);
  });
});
