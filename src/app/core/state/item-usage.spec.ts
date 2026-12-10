import { RosterEntry } from '../models';
import { itemUsage } from './item-usage';

const entry = (id: string, gearTier: number, slots: boolean[] = []): RosterEntry =>
  ({
    id,
    name: id,
    unlocked: true,
    power: gearTier,
    gearTier,
    gearSlots: slots,
  }) as unknown as RosterEntry;

describe('itemUsage', () => {
  it('counts the slots still to fill and the characters already past the tier', () => {
    const slots = [true, false, false, true, false, false];
    const usage = itemUsage(
      [
        { character: { id: 'Low' }, equips: { '17': slots } },
        { character: { id: 'Same' }, equips: { '17': slots } },
        { character: { id: 'High' }, equips: { '17': slots } },
      ],
      [
        entry('Low', 15),
        entry('Same', 17, [true, false, false, false, false, false]),
        entry('High', 18),
      ],
    );
    expect(usage.users.map((u) => [u.id, u.slots])).toEqual([
      ['Low', 2],
      ['Same', 1],
    ]);
    expect(usage.past).toBe(1);
    expect(usage.slots).toBe(3);
  });
});
