import { translated } from '../i18n/i18n';
import { InventoryItem, InventoryType } from '../models';

/** Page order: currencies first, then what upgrades characters. */
export const INVENTORY_ORDER: InventoryType[] = [
  'OTHER',
  'ABILITY_MATERIAL',
  'GEAR',
  'ISOITEM',
  'RS',
  'SHARD',
  'CONSUMABLE',
  'COSTUME',
];

export const INVENTORY_LABELS: Record<InventoryType, string> = translated({
  OTHER: 'Valute',
  ABILITY_MATERIAL: 'Materiali abilità',
  GEAR: 'Gear',
  ISOITEM: 'ISO-8',
  RS: 'Stelle rosse',
  SHARD: 'Shard',
  CONSUMABLE: 'Consumabili e orb',
  COSTUME: 'Costumi',
});

export type InventorySort = 'quantity' | 'name';

export interface InventoryGroup {
  type: InventoryType;
  items: InventoryItem[];
}

/** Items matching the search, grouped by type in page order, sorted inside each group. */
export function inventoryGroups(
  items: InventoryItem[],
  query = '',
  sort: InventorySort = 'quantity',
): InventoryGroup[] {
  const q = query.trim().toLowerCase();
  const hit = (x: InventoryItem) =>
    !q || (x.name ?? '').toLowerCase().includes(q) || x.id.toLowerCase().includes(q);
  const by =
    sort === 'name'
      ? (a: InventoryItem, b: InventoryItem) => (a.name ?? a.id).localeCompare(b.name ?? b.id)
      : (a: InventoryItem, b: InventoryItem) =>
          b.quantity - a.quantity || (a.name ?? a.id).localeCompare(b.name ?? b.id);
  return INVENTORY_ORDER.map((type) => ({
    type,
    items: items.filter((x) => x.type === type && hit(x)).sort(by),
  })).filter((g) => g.items.length);
}
