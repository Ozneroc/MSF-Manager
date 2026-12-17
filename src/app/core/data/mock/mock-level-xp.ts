import { LevelXp } from '../../models';

/** Level, XP and gold of the four training modules (Twinfinite, third party, dated). */
const MODULES = [
  [1, 50, 315],
  [2, 200, 1_250],
  [3, 800, 5_000],
  [4, 1_600, 10_000],
];

/** Shape of the two XP fields of GET /game/v1/upgradeData (the XP curve is illustrative). */
export const MOCK_LEVEL_XP: LevelXp = {
  totals: Array.from({ length: 106 }, (_, level) =>
    level ? Math.round((2.2 * (level ** 3 - 1)) / 10) * 10 : null,
  ),
  costs: MODULES.map(([level, xpReward, gold]) => ({
    xpReward,
    cost: [
      {
        item: { id: `TRAINING_L${level}`, name: `L${level} Training Module` },
        quantity: 1,
      },
      { item: 'GOLD', quantity: gold },
    ],
  })),
};
