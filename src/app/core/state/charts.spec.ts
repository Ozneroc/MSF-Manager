import { RosterEntry } from '../models';
import { gearRange, histogram, niceTicks, powerByOrigin, powerScatter, powerTop } from './charts';

const entry = (id: string, power: number, extra: Partial<RosterEntry> = {}): RosterEntry =>
  ({
    id,
    name: id,
    unlocked: true,
    power,
    gearTier: 10,
    yellowStars: 5,
    traitKeys: [],
    ...extra,
  }) as RosterEntry;

describe('charts', () => {
  const roster = [
    entry('A', 300, { traitKeys: ['bio'], gearTier: 12 }),
    entry('B', 500, { traitKeys: ['tech'], gearTier: 15 }),
    entry('C', 100, { traitKeys: ['tech'] }),
    entry('D', 900, { unlocked: false, traitKeys: ['tech'], gearTier: 20 }),
  ];

  it('ranks unlocked characters by power', () => {
    expect(powerTop(roster, 2).map((d) => d.key)).toEqual(['B', 'A']);
  });

  it('sums power per origin without locked characters', () => {
    const tech = powerByOrigin(roster).find((o) => o.origin === 'Tech');
    expect(tech).toEqual({ origin: 'Tech', power: 600, count: 2 });
  });

  it('counts each value and clamps to the range', () => {
    expect(histogram(roster, (e) => e.gearTier, 11, 14)).toEqual([
      { at: 11, count: 1 },
      { at: 12, count: 1 },
      { at: 13, count: 0 },
      { at: 14, count: 1 },
    ]);
  });

  it('spans the owned gear tiers', () => {
    expect(gearRange(roster)).toEqual([10, 15]);
  });
});

describe('scatter helpers', () => {
  it('plots unlocked characters only', () => {
    const pts = powerScatter(
      [entry('A', 300, { gearTier: 12 }), entry('B', 1, { unlocked: false })],
      'gear',
    );
    expect(pts).toEqual([{ key: 'A', label: 'A', x: 12, y: 300, link: ['/roster', 'A'] }]);
  });

  it('makes round ticks covering the maximum', () => {
    expect(niceTicks(735_200)).toEqual([0, 200_000, 400_000, 600_000, 800_000]);
    expect(niceTicks(0)).toEqual([0]);
  });
});
