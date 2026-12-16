import { EventChallenge, NodeInfo } from '../../models';
import { tr } from './mock-raids';

/**
 * Shape of GET /game/v1/episodics/unlockEvent/{id}?nodeInfo=part&nodeReqs=full for a running
 * Trial (subset): one chapter per difficulty; here difficulty 8 only, missions 2–10.
 */
export function mockEventChallenges(now = Date.now() / 1000): EventChallenge[] {
  // Missions 2–10: "+" = traits a character must all have, "|" = any of them.
  const MISSIONS = ['OutOfTime', 'Cosmic+Bio', 'Hero+Skill', 'Villain', 'Cabal'];
  MISSIONS.push(...MISSIONS.slice(1, 4), 'OutOfTime|Cabal');
  const tiers: Record<string, NodeInfo> = {};
  for (let n = 2; n <= 10; n++) {
    const key = MISSIONS[n - 2];
    const all = key.includes('+');
    const traits = key.split(/[+|]/).map((id) => tr(id));
    tiers[n] = {
      name: `Mission ${n}`,
      isBoss: n === 10,
      requirements: {
        maxCharacters: 5,
        anyCharacterFilters: [all ? { allTraits: traits } : { anyTraits: traits }],
      },
    };
  }
  const name = 'Old Man Logan Trials';
  return [
    {
      event: { id: 'mock-oml-trials', name, startTime: now - 86_400, endTime: now + 518_400 },
      episodic: { id: 'OldManLogan_Trials', name, chapters: { '8': { tiers } } },
    },
  ];
}
