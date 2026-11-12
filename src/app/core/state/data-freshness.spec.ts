import { CharacterSource } from '../data/character-sources';
import { dataFreshness, polishDate } from './data-freshness';

const source = (name: string, until?: string, afterUntil?: CharacterSource['afterUntil']) =>
  ({
    name,
    teams: '',
    status: 'event',
    source: '',
    confidence: '',
    until,
    afterUntil,
  }) as CharacterSource;

describe('dataFreshness', () => {
  it('reads Polish dates', () => {
    expect(polishDate('12 listopada 2026')).toBe('2026-11-12');
    expect(polishDate('1 września 2026')).toBe('2026-09-01');
    expect(polishDate('wczoraj')).toBeUndefined();
  });

  it('measures the age of each dataset and flags data older than two weeks', () => {
    const now = new Date(2026, 10, 30);
    const f = dataFreshness(
      now,
      [],
      [
        ['A', '12 listopada 2026'],
        ['B', '28 listopada 2026'],
      ],
    );
    expect(f.items.map((i) => i.days)).toEqual([18, 2]);
    expect(f.oldest).toBe(18);
    expect(f.stale).toBe(true);
  });

  it('splits sources past their end into settled and unsure', () => {
    const now = new Date(2026, 10, 12);
    const f = dataFreshness(
      now,
      [
        source('Gone', '2026-11-02', 'unavailable'),
        source('Unknown', '2026-11-06'),
        source('Later', '2026-11-20'),
        source('Today', '2026-11-12'),
      ],
      [],
    );
    expect(f.settled.map((s) => s.name)).toEqual(['Gone']);
    expect(f.unsure.map((s) => s.name)).toEqual(['Unknown']);
  });
});
