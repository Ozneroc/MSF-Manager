import { RosterEntry } from '../models';
import { addSnapshot, baseline, changes, daysBefore, stalled, takeSnapshot } from './history';

const entry = (id: string, power: number, gearTier: number, unlocked = true): RosterEntry =>
  ({
    id,
    name: id,
    unlocked,
    power,
    level: 90,
    gearTier,
    yellowStars: 7,
    redStars: 5,
    diamonds: 0,
    iso: { level: 0 },
  }) as unknown as RosterEntry;

describe('history', () => {
  it('keeps one snapshot per day, oldest first', () => {
    const a = takeSnapshot([entry('A', 10, 15)], '2026-12-02');
    const b = takeSnapshot([entry('A', 12, 16)], '2026-12-01');
    const c = takeSnapshot([entry('A', 20, 17)], '2026-12-02');
    expect(addSnapshot(addSnapshot([a], b), c).map((s) => [s.day, s.power])).toEqual([
      ['2026-12-01', 12],
      ['2026-12-02', 20],
    ]);
  });

  it('lists what changed since the baseline', () => {
    const roster = [entry('A', 20, 17), entry('B', 5, 10)];
    const old = takeSnapshot([entry('A', 10, 15)], '2026-11-01');
    const now = takeSnapshot(roster, '2026-12-10');
    const list = [old, now];
    expect(baseline(list, 7)).toBe(old);
    const diff = changes(old, now, roster);
    expect(diff.map((c) => [c.id, c.power, c.steps.map((s) => s.kind)])).toEqual([
      ['A', 10, ['gear']],
      ['B', 5, ['unlocked']],
    ]);
  });

  it('finds characters unchanged for weeks', () => {
    const a = entry('A', 10, 15);
    const list = [
      takeSnapshot([a], '2026-11-01'),
      takeSnapshot([a], '2026-11-20'),
      takeSnapshot([a], '2026-12-10'),
    ];
    expect(stalled(list, [a], 28)).toEqual([{ entry: a, since: '2026-11-01' }]);
    expect(daysBefore('2026-12-10', 28)).toBe('2026-11-12');
  });
});
