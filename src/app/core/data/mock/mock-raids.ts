import { RaidInfo, Requirements, TraitObject } from '../../models';

const tr = (id: string, name = id): TraitObject => ({ id, name });

const node = (gearTier: number, traits: TraitObject[], extra: Partial<Requirements> = {}) => ({
  requirements: {
    maxCharacters: 5,
    anyCharacterFilters: [{ anyTraits: traits, gearTier }],
    ...extra,
  } satisfies Requirements,
});

/** Shape of GET /game/v1/dds?nodeInfo=part&nodeReqs=full&raidInfo=full (subset). */
export const MOCK_DDS: RaidInfo[] = [
  {
    id: 'DD8',
    name: 'Dark Dimension VIII',
    rooms: {
      X1: { name: 'Nodo 1', ...node(17, [tr('Hero')]) },
      X2: { name: 'Nodo 2', ...node(17, [tr('Villain')]) },
      X3: { name: 'Nodo 3', ...node(17, [tr('Mutant'), tr('Xmen', 'X-Men')]) },
      X4: { name: 'Nodo 4', ...node(17, [tr('Hero')]) },
      X5: {
        name: 'Nodo 5',
        isBoss: true,
        requirements: {
          maxCharacters: 5,
          anyCharacterFilters: [{ allTraits: [tr('Mystic')], gearTier: 18, iso8ClassLevel: 8 }],
        },
      },
    },
  },
];

/** Shape of GET /game/v1/raids?nodeInfo=none&raidInfo=full (subset). */
export const MOCK_RAIDS: RaidInfo[] = [
  {
    id: 'Raid_Annihilation',
    name: 'Annihilation',
    maxDifficulty: 3,
    difficulties: {
      '1': { name: 'D1', requirements: { anyCharacterFilters: [{ gearTier: 12 }] } },
      '2': { name: 'D2', requirements: { anyCharacterFilters: [{ gearTier: 15 }] } },
      '3': {
        name: 'D3',
        requirements: { anyCharacterFilters: [{ gearTier: 16, iso8ClassLevel: 3 }] },
      },
    },
  },
];
