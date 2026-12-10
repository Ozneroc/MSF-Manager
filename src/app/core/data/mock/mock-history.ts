import { RosterEntry } from '../../models';
import { Snapshot, daysBefore, takeSnapshot } from '../../state/history';

const hash = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return h >>> 0;
};

/**
 * Demo history: a snapshot every three days for 90 days. Going back in time each character
 * loses a gear tier, a star or a few levels at its own pace; about a third never change, so
 * the page has stalled characters too.
 */
export function mockHistory(roster: RosterEntry[], today: string): Snapshot[] {
  const list: Snapshot[] = [];
  for (let back = 90; back >= 0; back -= 3) {
    const past = roster.map((e) => {
      const h = hash(e.id);
      if (!e.unlocked || h % 3 === 0) return e;
      // Steps undone by this far back: one every `pace` days.
      const pace = 12 + (h % 25);
      const steps = Math.floor(back / pace);
      if (!steps) return e;
      // Unlocked within the period: missing from the oldest snapshots.
      if (h % 11 === 0 && steps > 3) return { ...e, unlocked: false };
      return {
        ...e,
        power: Math.round(e.power * Math.pow(0.95, steps)),
        gearTier: Math.max(1, e.gearTier - Math.ceil(steps / 2)),
        level: Math.max(1, e.level - steps * 2),
        yellowStars: Math.max(1, e.yellowStars - Math.floor(steps / 3)),
      };
    });
    list.push(takeSnapshot(past, daysBefore(today, back)));
  }
  return list;
}
