import { TEAM_GUIDES, TeamGuide } from '../data/team-guides';
import { KNOWN_META } from '../data/known-meta';
import { RosterEntry } from '../models';
import { toRosterEntry } from './roster.mapper';
import { byPositions, guideFor } from './team-guides';

const e = (name: string): RosterEntry =>
  toRosterEntry(
    { id: name.replace(/\W/g, ''), name, traits: [] },
    { id: name, level: 1, power: 1 },
  );

const guides: TeamGuide[] = [
  {
    team: 'West Coast Avengers',
    aliases: ['WestCoastAvenger'],
    members: [],
    modes: [],
    how: [],
    positions: ['Tigra', 'War Machine'],
    sources: [],
    checked: '2026-11-29',
  },
];

describe('team guides', () => {
  it('finds a guide by name, alias or trait spelling', () => {
    expect(guideFor('West Coast Avengers', guides)?.team).toBe('West Coast Avengers');
    expect(guideFor('WestCoastAvenger', guides)?.team).toBe('West Coast Avengers');
    expect(guideFor('west coast avenger', guides)?.team).toBe('West Coast Avengers');
    expect(guideFor('Hydra', guides)).toBeUndefined();
  });

  it('puts the guide slots first and keeps the rest in order', () => {
    const squad = ['Hawkeye', 'War Machine', 'Mockingbird', 'Tigra', 'Wasp (Janet)'].map(e);
    expect(byPositions(squad, ['Tigra', 'War Machine'])?.map((m) => m.name)).toEqual([
      'Tigra',
      'War Machine',
      'Hawkeye',
      'Mockingbird',
      'Wasp (Janet)',
    ]);
  });

  it('fills open slots with the remaining members, keeping named slots in place', () => {
    const squad = ['Sunspot', 'Warlock', 'Magik', 'Cannonball', 'Wolfsbane'].map(e);
    expect(
      byPositions(squad, ['Cannonball', '*', 'Wolfsbane', '*', 'Warlock'])?.map((m) => m.name),
    ).toEqual(['Cannonball', 'Sunspot', 'Wolfsbane', 'Magik', 'Warlock']);
  });

  it('ignores positions the squad does not have', () => {
    const squad = ['Hawkeye', 'Mockingbird', 'Tigra'].map(e);
    expect(byPositions(squad, ['Tigra', 'War Machine'])).toBeUndefined();
    expect(byPositions(squad, undefined)).toBeUndefined();
  });

  it('keeps the data consistent', () => {
    const known = new Set(KNOWN_META.map((k) => k.name));
    for (const g of TEAM_GUIDES) {
      // Positions name members of the team; sources are dated.
      for (const p of (g.positions ?? []).filter((x) => x !== '*')) {
        expect(p.split('|').some((o) => g.members.includes(o))).toBe(true);
      }
      expect(g.sources.length).toBeGreaterThan(0);
      for (const s of g.sources) expect(s.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(g.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const name of Object.keys({ ...g.roles, ...g.iso })) {
        expect(g.members).toContain(name);
      }
    }
    // Known teams keep their names in the guides (no typos that would break the lookup).
    expect(TEAM_GUIDES.filter((g) => !known.has(g.team) && !g.aliases?.length)).toEqual([]);
  });
});
