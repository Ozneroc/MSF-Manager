import { ModeTeams } from '../data/mode-teams';
import { RosterEntry } from '../models';
import { adviceFor, ddLevel, resolveAdvice } from './mode-teams';

const advice = (id: string, scope: ModeTeams['scope']): ModeTeams => ({
  id,
  scope,
  title: id,
  teams: [],
  confidence: '3P',
  source: '',
  asOf: '',
});

describe('mode teams', () => {
  it('reads Dark Dimension levels from tier and mode names', () => {
    expect(ddLevel('DD8')).toBe(8);
    expect(ddLevel('Dark Dimension VIII')).toBe(8);
    expect(ddLevel('Nodo 3')).toBeUndefined();
  });

  it('matches advice to a group by Dark Dimension level, raid or Breaker', () => {
    const all = [
      advice('dd6', { kind: 'dd', levels: [6] }),
      advice('dd8', { kind: 'dd', levels: [8] }),
      advice('raid', { kind: 'raid' }),
      advice('other', { kind: 'other' }),
    ];
    expect(adviceFor(all, 'Dark Dimension VIII', ['Nodo 1']).map((a) => a.id)).toEqual(['dd8']);
    expect(adviceFor(all, 'Dark Dimension', ['DD6', 'DD8']).map((a) => a.id)).toEqual([
      'dd6',
      'dd8',
    ]);
    expect(adviceFor(all, 'Annihilation', ['D1'], true).map((a) => a.id)).toEqual(['raid']);
  });

  it('builds a team missing from the meta list from its trait', () => {
    const roster = ['A', 'B', 'C'].map(
      (id) =>
        ({
          id,
          name: id,
          unlocked: id !== 'C',
          power: 1,
          traits: [{ id: 'Gamma', name: 'Gamma' }],
          traitKeys: ['gamma'],
        }) as unknown as RosterEntry,
    );
    const r = resolveAdvice({ ...advice('x', { kind: 'other' }), teams: ['Gamma'] }, [], roster);
    expect(r.teams[0].members.length).toBe(3);
    expect(r.teams[0].owned).toBe(2);
  });
});
