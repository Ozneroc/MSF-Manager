import { buildRoster } from '../../core/state/roster.mapper';
import { rosterCsv } from './roster-csv';

const entries = buildRoster(
  [
    { id: 'A', name: 'Alpha; "One"', traits: ['Hero', 'Mutant'] },
    { id: 'L', name: '=Locked', traits: ['Hero'] },
  ],
  [
    {
      id: 'A',
      level: 90,
      activeYellow: 7,
      activeRed: 9,
      gearTier: 19,
      gearSlots: [true, true, false, false, false, false],
      basic: 7,
      special: 6,
      ultimate: 5,
      passive: 4,
      iso8: { active: 'striker', striker: 11, matrix: 'blue' },
      power: 500,
      favorite: true,
    },
  ],
);
const next = new Map([['L', { stars: 3, needed: 100, owned: 40, ready: false }]]);

describe('rosterCsv', () => {
  const rows = rosterCsv(entries, next, ';').split('\r\n');

  it('writes a header and one row per character, in the given order', () => {
    expect(rows).toHaveLength(3);
    expect(rows[0].startsWith('ID;Personaggio;Sbloccato;')).toBe(true);
    expect(rows[0].split(';')).toHaveLength(21);
  });

  it('writes the build and quotes separators and quotes', () => {
    expect(rows[1]).toBe(
      'A;"Alpha; ""One""";Sì;Sì;500;90;7;7;2;19;2;7;6;5;4;Striker;11;blue;;;Hero, Mutant',
    );
  });

  it('leaves the build empty for locked characters and defuses formulas', () => {
    expect(rows[2]).toBe(`L;'=Locked;No;No;;;;;;;;;;;;;;;40;100;Hero`);
  });

  it('quotes the trait list when the comma is the separator', () => {
    expect(rosterCsv(entries, next, ',')).toContain('"Hero, Mutant"');
  });
});
