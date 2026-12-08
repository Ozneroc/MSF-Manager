import { EventInfo } from '../models';
import { eventTodos } from './todo';

const NOW = 1_000_000 * 1000;
const H = 3600;

const ev = (id: string, hoursLeft: number, progress: object, tiers = 0): EventInfo =>
  ({
    id,
    type: 'milestone',
    name: id,
    startTime: NOW / 1000 - 10 * H,
    endTime: NOW / 1000 + hoursLeft * H,
    milestone: {
      brackets: [
        {
          objective: {
            progress,
            tiers: Object.fromEntries(Array.from({ length: tiers }, (_, i) => [String(i + 1), {}])),
          },
        },
      ],
    },
  }) as EventInfo;

describe('eventTodos', () => {
  const all = () => true;

  it('lists unclaimed tiers, also of events the player no longer qualifies for', () => {
    const list = eventTodos(
      [ev('a', 100, { points: 5, claimableTiers: [2, 1] })],
      () => false,
      NOW,
    );
    expect(list.map((x) => [x.kind, x.text])).toEqual([['claim', 'soglie 1, 2 da riscuotere']]);
  });

  it('flags events ending soon with tiers left, not finished ones', () => {
    const list = eventTodos(
      [
        ev('soon', 10, { points: 50, completedTier: 2 }, 5),
        ev('done', 10, { points: 99, completedTier: 5 }, 5),
        ev('later', 100, { points: 50, completedTier: 2 }, 5),
      ],
      all,
      NOW,
    );
    expect(list.map((x) => `${x.kind}:${x.event.id}`)).toEqual(['risk:soon']);
  });

  it('flags events not started yet', () => {
    const list = eventTodos([ev('idle', 100, { points: 0 })], all, NOW);
    expect(list.map((x) => x.kind)).toEqual(['idle']);
  });
});
