import { SearchEntry, matchScore, normalizeSearch, searchEntries } from './search';

const entry = (kind: SearchEntry['kind'], title: string, extra: Partial<SearchEntry> = {}) =>
  ({ kind, id: title, title, link: '/', ...extra }) as SearchEntry;

describe('normalizeSearch', () => {
  it('drops accents, case and punctuation', () => {
    expect(normalizeSearch('  Spider-Man (Miles) ')).toBe('spider man miles');
    expect(normalizeSearch('Crèdito')).toBe('credito');
  });
});

describe('matchScore', () => {
  it('ranks exact, prefix, word prefix, joined and contained matches', () => {
    expect(matchScore('Thor', 'thor')).toBe(100);
    expect(matchScore('Thor (Infinity War)', 'thor')).toBe(80);
    expect(matchScore('Spider-Man (Miles)', 'mil spi')).toBe(60);
    expect(matchScore('Spider-Man', 'spiderman')).toBe(40);
    expect(matchScore('Apocalypse', 'calyp')).toBe(45);
    expect(matchScore('Thor', 'hulk')).toBe(0);
    expect(matchScore('Thor', 'o')).toBe(0);
    expect(matchScore('Odin', 'o')).toBe(80);
  });
});

describe('searchEntries', () => {
  const entries = [
    entry('character', 'Thor', { weight: 10 }),
    entry('character', 'Thor (Infinity War)', { weight: 50 }),
    entry('team', 'Asgardians', { keywords: ['Thor', 'Loki'] }),
    entry('page', 'Roster'),
    entry('item', 'Thor shards', { weight: 3 }),
  ];

  it('groups by kind in a fixed order, best match first', () => {
    const groups = searchEntries(entries, 'thor');
    expect(groups.map((g) => g.kind)).toEqual(['character', 'team', 'item']);
    expect(groups[0].entries.map((e) => e.title)).toEqual(['Thor', 'Thor (Infinity War)']);
  });

  it('finds entries by keyword', () => {
    expect(searchEntries(entries, 'loki')[0].entries[0].title).toBe('Asgardians');
  });

  it('breaks ties by weight and caps each group', () => {
    const many = Array.from({ length: 9 }, (_, i) =>
      entry('item', `Gear ${i}`, { id: `g${i}`, weight: i }),
    );
    const [group] = searchEntries(many, 'gear', 3);
    expect(group.entries.map((e) => e.id)).toEqual(['g8', 'g7', 'g6']);
  });

  it('returns nothing for an empty query', () => {
    expect(searchEntries(entries, '  ')).toEqual([]);
  });
});
