import { InventoryItem } from '../models';
import { inventoryGroups } from './inventory';

const item = (id: string, type: InventoryItem['type'], quantity: number): InventoryItem => ({
  id,
  name: id,
  type,
  quantity,
});

describe('inventoryGroups', () => {
  const items = [
    item('Gear B', 'GEAR', 5),
    item('Gold', 'OTHER', 100),
    item('Gear A', 'GEAR', 50),
    item('Cores', 'OTHER', 10),
  ];

  it('puts currencies first and sorts by quantity', () => {
    const groups = inventoryGroups(items);
    expect(groups.map((g) => g.type)).toEqual(['OTHER', 'GEAR']);
    expect(groups[1].items.map((x) => x.id)).toEqual(['Gear A', 'Gear B']);
  });

  it('filters by name and sorts by name', () => {
    const groups = inventoryGroups(items, 'gear', 'name');
    expect(groups.map((g) => g.items.map((x) => x.id))).toEqual([['Gear A', 'Gear B']]);
  });
});
