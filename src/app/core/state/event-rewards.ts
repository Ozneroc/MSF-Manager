import { locale, t } from '../i18n/i18n';
import { Bracket, EventInfo, forEachRewardItem } from '../models';

/** Shards of one character an event can award (summed over all its reward tiers). */
export interface ShardOffer {
  event: EventInfo;
  itemId: string;
  /** Free-track shards from reaching every tier. */
  guaranteed: number;
  /** Premium-track shards (e.g. paid battle pass). */
  premium: number;
  /** Shards inside random packages — at most this many, not certain. */
  possible: number;
  /** Already running (otherwise announced / upcoming). */
  live: boolean;
}

/**
 * Character shards awarded by running and upcoming events, read from their objective tiers
 * (`/player/v1/events?objRewards=full`). Keyed by shard item id; ended events are skipped.
 * Live offers come first, then the largest guaranteed amount.
 */
export function shardOffers(
  events: EventInfo[],
  shardIds: ReadonlySet<string>,
  nowSec = Date.now() / 1000,
): Map<string, ShardOffer[]> {
  const result = new Map<string, ShardOffer[]>();
  for (const event of events) {
    if (event.endTime <= nowSec) continue;
    const perItem = new Map<string, ShardOffer>();
    const offer = (id: string) => {
      let o = perItem.get(id);
      if (!o) {
        o = {
          event,
          itemId: id,
          guaranteed: 0,
          premium: 0,
          possible: 0,
          live: event.startTime <= nowSec,
        };
        perItem.set(id, o);
      }
      return o;
    };
    for (const bracket of bracketsOf(event)) {
      for (const tier of Object.values(bracket.objective?.tiers ?? {})) {
        forEachRewardItem(tier.rewards, (id, qty, random) => {
          if (!shardIds.has(id)) return;
          if (random) offer(id).possible += qty;
          else offer(id).guaranteed += qty;
        });
        forEachRewardItem(tier.premiumRewards, (id, qty, random) => {
          if (!shardIds.has(id)) return;
          if (random) offer(id).possible += qty;
          else offer(id).premium += qty;
        });
      }
    }
    for (const [id, o] of perItem) result.set(id, [...(result.get(id) ?? []), o]);
  }
  for (const offers of result.values()) {
    offers.sort((a, b) => Number(b.live) - Number(a.live) || b.guaranteed - a.guaranteed);
  }
  return result;
}

/** Shards an offer can surely bring (free track, plus premium when counted). */
export function offeredShards(offer: ShardOffer, withPremium = false): number {
  return offer.guaranteed + (withPremium ? offer.premium : 0);
}

function bracketsOf(event: EventInfo): Bracket[] {
  return [
    ...(event.milestone?.brackets ?? []),
    ...(event.blitz?.brackets ?? []),
    ...(event.tower?.brackets ?? []),
    ...(event.battlePass?.brackets ?? []),
    ...(event.strikePass?.brackets ?? []),
  ];
}

/** "Evento «Fear Tower»: +120 shard (fino al 18/10)" / "… dal 20/10" for upcoming ones. */
export function offerSummary(offer: ShardOffer): string {
  const date = (sec: number) =>
    new Date(sec * 1000).toLocaleDateString(locale(), { day: 'numeric', month: 'numeric' });
  const name = offer.event.name ?? offer.event.id;
  const parts = [];
  if (offer.guaranteed) parts.push(t('+{n} shard', { n: offer.guaranteed }));
  if (offer.premium) parts.push(t('+{n} nella versione premium', { n: offer.premium }));
  if (offer.possible) parts.push(t('fino a {n} casuali', { n: offer.possible }));
  const when = offer.live
    ? t('fino al {d}', { d: date(offer.event.endTime) })
    : t('dal {d}', { d: date(offer.event.startTime) });
  return t('Evento «{name}»: {what} ({when})', { name, what: parts.join(', '), when });
}
