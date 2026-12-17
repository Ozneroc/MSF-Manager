import { ItemCost, LevelXp, RosterEntry, itemId } from '../models';
import { Inventory } from './farming-calc';

/** Slots to fill in every gear tier before moving to the next. */
const GEAR_SLOTS = 6;

/** The best training module, the unit every need is counted in. */
export interface TrainingModule {
  id: string;
  name?: string;
  xp: number;
  /** What using one costs besides the module itself (gold). */
  fee?: { id: string; quantity: number };
}

/** How far a character is from a target level and gear tier. */
export interface LevelGap {
  entry: RosterEntry;
  /** Levels still to gain (0 = target reached). */
  levels: number;
  /**
   * XP between the two levels; undefined when the table does not cover them. The API does not
   * say how far into its level a character is, so it can be a little too high.
   */
  xp?: number;
  /** Best modules that give that XP. */
  modules?: number;
  /** Gear tiers still to gain. */
  tiers: number;
  /** Gear pieces still to equip to get there, without those already on. */
  pieces: number;
}

/** XP from level `from` to level `to`. */
export function xpBetween(totals: LevelXp['totals'], from: number, to: number): number | undefined {
  if (to <= from) return 0;
  const start = totals?.[from];
  const end = totals?.[to];
  return typeof start === 'number' && typeof end === 'number' ? end - start : undefined;
}

/** The module of a way to gain XP: the item used fewest of (one module, hundreds of gold). */
function moduleOf(cost: readonly ItemCost[]): ItemCost | undefined {
  return [...cost].sort((a, b) => (a.quantity ?? 1) - (b.quantity ?? 1))[0];
}

/** The module worth most XP. */
export function bestModule(costs: LevelXp['costs']): TrainingModule | undefined {
  const way = [...(costs ?? [])]
    .filter((w) => w.xpReward > 0 && w.cost.length)
    .sort((a, b) => b.xpReward - a.xpReward)[0];
  const module = way && moduleOf(way.cost);
  const id = itemId(module?.item);
  if (!way || !module || !id) return undefined;
  const fee = way.cost.find((c) => c !== module);
  const feeId = itemId(fee?.item);
  return {
    id,
    name: typeof module.item === 'object' ? module.item.name : undefined,
    xp: way.xpReward / (module.quantity ?? 1),
    fee: feeId ? { id: feeId, quantity: (fee?.quantity ?? 1) / (module.quantity ?? 1) } : undefined,
  };
}

/** XP of every module owned, of any kind, whatever the gold. */
export function ownedModuleXp(costs: LevelXp['costs'], inventory: Inventory): number {
  return (costs ?? []).reduce((sum, way) => {
    const module = moduleOf(way.cost);
    const owned = inventory.get(itemId(module?.item) ?? '') ?? 0;
    return sum + (owned * way.xpReward) / (module?.quantity ?? 1);
  }, 0);
}

/** Pieces to equip to go from the character's tier to `target`: every slot of each tier between. */
export function gearPieces(entry: RosterEntry, target: number): number {
  const tiers = target - entry.gearTier;
  return tiers > 0 ? tiers * GEAR_SLOTS - entry.gearSlots.filter(Boolean).length : 0;
}

/**
 * Gaps of the unlocked characters: closest to the targets first (levels, then gear pieces),
 * those who reached both last.
 */
export function levelGaps(
  entries: readonly RosterEntry[],
  target: { level: number; gear: number },
  data: LevelXp,
): LevelGap[] {
  const module = bestModule(data.costs);
  const done = (g: LevelGap) => Number(!g.levels && !g.tiers);
  return entries
    .filter((e) => e.unlocked)
    .map((entry): LevelGap => {
      const xp = xpBetween(data.totals, entry.level, target.level);
      return {
        entry,
        levels: Math.max(0, target.level - entry.level),
        xp,
        modules: module && xp !== undefined ? Math.ceil(xp / module.xp) : undefined,
        tiers: Math.max(0, target.gear - entry.gearTier),
        pieces: gearPieces(entry, target.gear),
      };
    })
    .sort(
      (a, b) =>
        done(a) - done(b) ||
        a.levels - b.levels ||
        a.pieces - b.pieces ||
        b.entry.power - a.entry.power,
    );
}
