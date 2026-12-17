import { LevelXp } from '../../models';

/** Shape of the two XP fields of GET /game/v1/upgradeData (illustrative numbers). */
export const MOCK_LEVEL_XP: LevelXp = {
  totals: Array.from({ length: 106 }, (_, level) =>
    level ? Math.round((6 * (level ** 3 - 1)) / 100) * 100 : null,
  ),
  costs: [
    {
      xpReward: 1_000,
      cost: [
        { item: 'XP_POTION', quantity: 1 },
        { item: 'GOLD', quantity: 500 },
      ],
    },
  ],
};
