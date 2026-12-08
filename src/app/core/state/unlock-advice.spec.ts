import { RosterEntry } from '../models';
import { Recommendation } from './advisor';
import { unlockAdvice } from './unlock-advice';

const entry = (id: string, unlocked = false): RosterEntry =>
  ({
    id,
    name: id,
    unlocked,
    power: 100,
    level: 1,
    gearTier: 1,
    yellowStars: 0,
    redStars: 0,
    diamonds: 0,
    iso: { level: 0 },
    traits: [] as string[],
    traitKeys: [] as string[],
    shardItemId: `SHARD_${id}`,
  }) as unknown as RosterEntry;

const rec = (e: RosterEntry, value: number, completes = false): Recommendation =>
  ({
    entry: e,
    kind: 'unlock',
    value,
    key: false,
    teams: [{ name: 'Team', completes, nearlyCompletes: false }],
  }) as unknown as Recommendation;

describe('unlockAdvice', () => {
  const a = entry('A');
  const b = entry('B');
  const c = entry('C');
  const d = entry('D');
  const base = {
    roster: [a, b, c, d, entry('Owned', true)],
    nextStars: new Map([['C', { stars: 3, needed: 20, owned: 15, ready: false }]]),
    offers: new Map(),
    tiers: [],
  };

  it('ranks team completers first and leaves unused characters out', () => {
    const out = unlockAdvice({
      ...base,
      recs: new Map([
        ['A', rec(a, 1)],
        ['B', rec(b, 4, true)],
      ]),
      sourceOf: () => undefined,
    });
    expect(out.picks.map((p) => p.entry.id)).toEqual(['B', 'A', 'C']);
    expect(out.picks[0].reasons[0].kind).toBe('completes');
    expect(out.others).toBe(1);
  });

  it('puts characters with closed sources apart', () => {
    const out = unlockAdvice({
      ...base,
      recs: new Map([['A', rec(a, 1)]]),
      sourceOf: (e) => (e.id === 'A' ? ({ name: 'A', status: 'paid' } as never) : undefined),
    });
    expect(out.blocked.map((p) => p.entry.id)).toEqual(['A']);
  });
});
