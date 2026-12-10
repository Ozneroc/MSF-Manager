import { RosterEntry } from '../models';

/** Power, level, gear tier, yellow stars, red stars, diamonds, ISO-8 level. */
export type CharState = [number, number, number, number, number, number, number];

/** The roster on one day, kept in the browser. */
export interface Snapshot {
  /** "2026-12-10", the player's local date. */
  day: string;
  /** Total power of the unlocked characters. */
  power: number;
  unlocked: number;
  /** Unlocked characters only. */
  chars: Record<string, CharState>;
}

/** About a year of daily snapshots. */
export const MAX_SNAPSHOTS = 366;

const FIELDS = ['power', 'level', 'gear', 'yellow', 'red', 'diamonds', 'iso'] as const;
export type ChangeKind = Exclude<(typeof FIELDS)[number], 'power'> | 'unlocked';

export interface CharChange {
  id: string;
  name: string;
  entry?: RosterEntry;
  /** Power gained (negative never happens in the game, but the data may say so). */
  power: number;
  steps: { kind: ChangeKind; from: number; to: number }[];
}

export function takeSnapshot(roster: RosterEntry[], day: string): Snapshot {
  const chars: Record<string, CharState> = {};
  let power = 0;
  for (const e of roster) {
    if (!e.unlocked) continue;
    power += e.power;
    chars[e.id] = [
      e.power,
      e.level,
      e.gearTier,
      e.yellowStars,
      e.redStars,
      e.diamonds,
      e.iso.active ? e.iso.level : 0,
    ];
  }
  return { day, power, unlocked: Object.keys(chars).length, chars };
}

/** Adds today's snapshot, replacing an earlier one of the same day, oldest first. */
export function addSnapshot(list: Snapshot[], snap: Snapshot, max = MAX_SNAPSHOTS): Snapshot[] {
  const rest = list.filter((s) => s.day !== snap.day);
  return [...rest, snap].sort((a, b) => a.day.localeCompare(b.day)).slice(-max);
}

/** "2026-12-10" minus `days`. */
export function daysBefore(day: string, days: number): string {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() - days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The snapshot to compare with: the last one at least `days` old, else the oldest. */
export function baseline(list: Snapshot[], days: number): Snapshot | undefined {
  const last = list[list.length - 1];
  if (!last || list.length < 2) return undefined;
  const limit = daysBefore(last.day, days);
  return [...list].reverse().find((s) => s.day <= limit) ?? list[0];
}

/** What changed per character between two snapshots, most power gained first. */
export function changes(from: Snapshot, to: Snapshot, roster: RosterEntry[]): CharChange[] {
  const byId = new Map(roster.map((e) => [e.id, e]));
  const out: CharChange[] = [];
  for (const [id, now] of Object.entries(to.chars)) {
    const before = from.chars[id];
    const steps: CharChange['steps'] = [];
    if (!before) steps.push({ kind: 'unlocked', from: 0, to: 1 });
    else {
      FIELDS.forEach((field, i) => {
        if (field !== 'power' && now[i] > before[i]) {
          steps.push({ kind: field, from: before[i], to: now[i] });
        }
      });
    }
    if (!steps.length) continue;
    const entry = byId.get(id);
    out.push({ id, name: entry?.name ?? id, entry, power: now[0] - (before?.[0] ?? 0), steps });
  }
  return out.sort((a, b) => b.power - a.power);
}

/**
 * Characters unchanged since a snapshot at least `days` old, among `wanted` (those still worth
 * developing), strongest first.
 */
export function stalled(
  list: Snapshot[],
  wanted: RosterEntry[],
  days: number,
): { entry: RosterEntry; since: string }[] {
  const last = list[list.length - 1];
  if (!last) return [];
  const limit = daysBefore(last.day, days);
  if (list[0].day > limit) return [];
  const out: { entry: RosterEntry; since: string }[] = [];
  for (const entry of wanted) {
    const now = last.chars[entry.id];
    if (!now) continue;
    // The oldest day since which it has looked exactly like now.
    let since = last.day;
    for (let i = list.length - 2; i >= 0; i--) {
      const s = list[i].chars[entry.id];
      if (!s || s.some((v, k) => k > 0 && v !== now[k])) break;
      since = list[i].day;
    }
    if (since <= limit) out.push({ entry, since });
  }
  return out.sort((a, b) => b.entry.power - a.entry.power);
}
