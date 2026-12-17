import { LevelXp, RosterEntry, itemId } from '../models';
import { Inventory } from './farming-calc';

/** How far a character is from a target level. */
export interface LevelGap {
  entry: RosterEntry;
  /** Levels still to gain (0 = target reached). */
  levels: number;
  /**
   * XP between the two levels; undefined when the table does not cover them. The API does not
   * say how far into its level a character is, so it can be a little too high.
   */
  xp?: number;
}

/** XP from level `from` to level `to`. */
export function xpBetween(totals: LevelXp['totals'], from: number, to: number): number | undefined {
  if (to <= from) return 0;
  const start = totals?.[from];
  const end = totals?.[to];
  return typeof start === 'number' && typeof end === 'number' ? end - start : undefined;
}

/** Gaps of the unlocked characters: closest to the target first, those who reached it last. */
export function levelGaps(
  entries: readonly RosterEntry[],
  target: number,
  totals: LevelXp['totals'],
): LevelGap[] {
  return entries
    .filter((e) => e.unlocked)
    .map((entry) => ({
      entry,
      levels: Math.max(0, target - entry.level),
      xp: xpBetween(totals, entry.level, target),
    }))
    .sort(
      (a, b) =>
        Number(!a.levels) - Number(!b.levels) ||
        a.levels - b.levels ||
        b.entry.power - a.entry.power,
    );
}

/** XP the inventory can give now, spending the items shared by several costs (gold) once. */
export function xpInInventory(costs: LevelXp['costs'], inventory: Inventory): number {
  const left = new Map(inventory);
  let xp = 0;
  for (const way of [...(costs ?? [])].sort((a, b) => b.xpReward - a.xpReward)) {
    const items = way.cost.map((c) => ({ id: itemId(c.item) ?? '', each: c.quantity ?? 1 }));
    const times = Math.min(
      ...items.filter((i) => i.each > 0).map((i) => Math.floor((left.get(i.id) ?? 0) / i.each)),
    );
    // No cost at all: not something the inventory provides.
    if (!Number.isFinite(times) || times <= 0) continue;
    for (const { id, each } of items) left.set(id, (left.get(id) ?? 0) - each * times);
    xp += times * way.xpReward;
  }
  return xp;
}
