import { InventoryItem, InventoryType, ItemCharacterInfo, itemId } from '../../models';
import { MOCK_CHARACTERS } from './mock-characters';
import { MOCK_INVENTORY } from './mock-farming';

const line = (
  type: InventoryType,
  id: string,
  name: string,
  quantity: number,
  extra: Partial<InventoryItem> = {},
): InventoryItem => ({ id, name, quantity, type, ...extra });

const NAMES: Record<string, string> = {
  GOLD: 'Oro',
  TRAINING_L3: 'L3 Training Module',
  TRAINING_L4: 'L4 Training Module',
  ABILITY_T1: 'Materiale abilità T1',
  ABILITY_T2: 'Materiale abilità T2',
  ABILITY_T3: 'Materiale abilità T3',
  ABILITY_T4: 'Materiale abilità T4',
};

/**
 * Shape of GET /player/v1/inventory?itemFormat=object, typed by the `itemType` lists
 * (subset): the farming inventory plus currencies, gear, ISO-8, orbs and costumes.
 */
export function mockInventoryDetails(): InventoryItem[] {
  const chars = new Map(MOCK_CHARACTERS.map((c) => [`SHARD_${c.id}`, c]));
  const base = MOCK_INVENTORY.flatMap((q): InventoryItem[] => {
    const id = itemId(q.item);
    if (!id) return [];
    const char = chars.get(id);
    if (char) {
      return [line('SHARD', id, `${char.name} (shard)`, q.quantity ?? 0, { characterId: char.id })];
    }
    const type: InventoryType = id.startsWith('ABILITY_')
      ? 'ABILITY_MATERIAL'
      : id.startsWith('TRAINING_')
        ? 'CONSUMABLE'
        : 'OTHER';
    return [line(type, id, NAMES[id] ?? id, q.quantity ?? 0)];
  });
  return [
    ...base,
    line('OTHER', 'CORES', 'Core di potere', 12_450),
    line('OTHER', 'RAID_CREDITS', 'Crediti raid', 38_200),
    line('OTHER', 'BLITZ_CREDITS', 'Crediti blitz', 154_900),
    line('OTHER', 'ARENA_CREDITS', 'Crediti arena', 21_350),
    line('OTHER', 'WAR_CREDITS', 'Crediti guerra', 9_800),
    line('OTHER', 'CRUCIBLE_CREDITS', 'Crediti crogiolo', 4_120),
    line('OTHER', 'UNI', 'Unità di addestramento', 0),
    line('GEAR', 'GEAR_T18_BIO', 'Siero rigenerativo T18', 34, { tier: 18 }),
    line('GEAR', 'GEAR_T17_TECH', 'Nanofibra T17', 112, { tier: 17 }),
    line('GEAR', 'GEAR_T16_MYSTIC', 'Runa arcana T16', 260, { tier: 16 }),
    line('GEAR', 'GEAR_T15_SKILL', 'Kit tattico T15', 418, { tier: 15 }),
    line('ISOITEM', 'ISO_CRYSTAL', 'Cristalli ISO-8', 8_650),
    line('ISOITEM', 'ISO_FRAGMENT_PURPLE', 'Frammenti ISO-8 viola', 140),
    line('RS', 'RS_CRYSTAL', 'Cristalli stella rossa', 1_920),
    line('RS', 'RS_ORB_PREMIUM', 'Orb stella rossa premium', 3, { isOrb: true }),
    line('CONSUMABLE', 'ORB_BLITZ', 'Orb blitz', 7, { isOrb: true }),
    line('CONSUMABLE', 'ORB_PREMIUM', 'Orb premium', 2, { isOrb: true }),
    line('COSTUME', 'COSTUME_IronMan_Modern', 'Iron Man — Moderno', 1),
    line('COSTUME', 'COSTUME_Storm_Classic', 'Storm — Classico', 1),
  ];
}

/**
 * Shape of GET /game/v1/items/{itemId}/characters (subset): demo gear goes to the characters
 * of its origin, at its tier, in one or two slots.
 */
export function mockItemCharacters(itemId: string): ItemCharacterInfo[] {
  const m = /^GEAR_T(\d+)_([A-Z]+)$/.exec(itemId);
  if (!m) return [];
  const tier = m[1];
  const origin = m[2][0] + m[2].slice(1).toLowerCase();
  return MOCK_CHARACTERS.filter((c) =>
    c.traits?.some((t) => typeof t !== 'string' && t.id === origin),
  ).map((c, i) => {
    const slots = [false, false, false, false, false, false];
    slots[i % 6] = true;
    if (i % 3 === 0) slots[(i + 3) % 6] = true;
    return { character: { id: c.id, name: c.name }, equips: { [tier]: slots } };
  });
}
