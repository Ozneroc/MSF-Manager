import { ItemCharacterInfo, RosterEntry } from '../models';

/** A character that still needs an item: the tiers and how many slots. */
export interface ItemUser {
  id: string;
  name: string;
  entry?: RosterEntry;
  /** Gear tiers where it still needs the item. */
  tiers: number[];
  /** Slots still to fill with it, across those tiers. */
  slots: number;
}

export interface ItemUsage {
  /** Characters still needing it, most slots first, then strongest. */
  users: ItemUser[];
  /** Characters whose gear is already past every tier that uses it. */
  past: number;
  /** Slots still to fill across the roster. */
  slots: number;
}

/**
 * Who in the roster still needs an item as gear: at a tier above the character's, every slot
 * that takes it; at its current tier, the slots not filled yet. Gear the item is crafted into
 * is not counted.
 */
export function itemUsage(infos: ItemCharacterInfo[], roster: RosterEntry[]): ItemUsage {
  const byId = new Map(roster.map((e) => [e.id, e]));
  const users: ItemUser[] = [];
  let past = 0;
  for (const info of infos) {
    const entry = byId.get(info.character.id);
    const gear = entry?.unlocked ? entry.gearTier : 0;
    const tiers: number[] = [];
    let slots = 0;
    for (const [key, equips] of Object.entries(info.equips ?? {})) {
      const tier = Number(key);
      const needed = equips.filter(
        (on, i) => on && (tier > gear || (tier === gear && !entry?.gearSlots[i])),
      );
      if (!needed.length) continue;
      tiers.push(tier);
      slots += needed.length;
    }
    if (!slots) {
      past++;
      continue;
    }
    users.push({
      id: info.character.id,
      name: entry?.name ?? info.character.name ?? info.character.id,
      entry,
      tiers: tiers.sort((a, b) => a - b),
      slots,
    });
  }
  users.sort((a, b) => b.slots - a.slots || (b.entry?.power ?? 0) - (a.entry?.power ?? 0));
  return { users, past, slots: users.reduce((n, u) => n + u.slots, 0) };
}
