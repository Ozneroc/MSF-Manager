import { translated } from '../i18n/i18n';
import { EventInfo, EventType, Progress } from '../models';

export const EVENT_TYPE_LABELS: Partial<Record<EventType, string>> = translated({
  milestone: 'Milestone',
  blitz: 'Blitz',
  tower: 'Torre',
  raid: 'Raid',
  raidSeason: 'Stagione raid',
  warSeason: 'Stagione di guerra',
  episodic: 'Campagna',
  pickYourPoison: 'Pick Your Poison',
  battlePass: 'Battle Pass',
  strikePass: 'Strike Pass',
  bonus: 'Bonus',
  donation: 'Donazioni',
  info: 'Info',
});

/** Families of event types, in the order the Events page shows them. */
export type EventGroup = 'milestone' | 'blitz' | 'raid' | 'tower' | 'campaign' | 'war' | 'other';

export const EVENT_GROUPS: readonly { id: EventGroup; types: readonly EventType[] }[] = [
  { id: 'milestone', types: ['milestone'] },
  { id: 'blitz', types: ['blitz'] },
  { id: 'raid', types: ['raid', 'raidSeason'] },
  { id: 'tower', types: ['tower'] },
  { id: 'campaign', types: ['episodic', 'pickYourPoison'] },
  { id: 'war', types: ['warSeason'] },
];

export const EVENT_GROUP_LABELS: Record<EventGroup, string> = translated({
  milestone: 'Milestone',
  blitz: 'Blitz',
  raid: 'Raid',
  tower: 'Torri',
  campaign: 'Campagne',
  war: 'Guerra',
  other: 'Altro',
});

/** The family of an event type; passes, bonuses, donations and info fall under "other". */
export function eventGroup(type: EventType): EventGroup {
  return EVENT_GROUPS.find((g) => g.types.includes(type))?.id ?? 'other';
}

/** First bracket's progress, wherever the event type keeps it. */
export function eventProgress(event: EventInfo): Progress | undefined {
  const holder = event.milestone ?? event.blitz ?? event.tower;
  return holder?.brackets?.[0]?.objective?.progress;
}

/** Human-readable "2d 5h" / "3h 12m" until `target` (seconds since epoch). */
export function formatTimeLeft(target: number, nowMs = Date.now()): string {
  const seconds = Math.max(0, Math.floor(target - nowMs / 1000));
  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor((seconds % 86_400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
