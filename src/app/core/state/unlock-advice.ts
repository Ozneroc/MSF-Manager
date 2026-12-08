import { CharacterSource } from '../data/character-sources';
import { ModeTier } from '../data/mode-requirements';
import { t } from '../i18n/i18n';
import { RosterEntry } from '../models';
import { Recommendation } from './advisor';
import { ShardOffer } from './event-rewards';
import { NextStar } from './farming-calc';
import { SOURCE_FACTOR, isObtainableNow } from './sources';
import { checkTier } from './tier-check';

/** Why a locked character is worth unlocking. */
export interface UnlockReason {
  kind: 'completes' | 'nearly' | 'team' | 'key' | 'mode' | 'shards' | 'event';
  text: string;
}

export interface UnlockPick {
  entry: RosterEntry;
  /** Higher = unlock sooner. */
  score: number;
  reasons: UnlockReason[];
  /** Shards owned / needed to unlock. */
  next?: NextStar;
  source?: CharacterSource;
  /** A running (or else upcoming) event awarding its shards. */
  offer?: ShardOffer;
  /** Mode tiers whose squads need it, e.g. "Dark Dimension VIII · Nodo 3". */
  modes: string[];
}

export interface UnlockAdvice {
  /** Worth unlocking and obtainable now, best first. */
  picks: UnlockPick[];
  /** Useful, but their shards cannot be farmed now (paid, endgame, closed). */
  blocked: UnlockPick[];
  /** Locked characters with nothing pointing at them. */
  others: number;
}

export interface UnlockInput {
  roster: RosterEntry[];
  /** Best advisor action per character id (unlock actions for locked ones). */
  recs: ReadonlyMap<string, Recommendation>;
  nextStars: ReadonlyMap<string, NextStar>;
  sourceOf: (entry: RosterEntry) => CharacterSource | undefined;
  offers: ReadonlyMap<string, ShardOffer[]>;
  tiers: ModeTier[];
}

/** Weight of each signal in the score. */
const W = { team: 1, mode: 0.6, key: 0.4, shards: 0.2, event: 0.15 };
/** Mode squads counted at most. */
const MAX_MODES = 3;

/**
 * Which locked characters to unlock first: those completing or strengthening known teams,
 * the key ones, those the mode squads miss, with shards already collected or an event giving
 * them now; a source that is slow or closed lowers the score.
 */
export function unlockAdvice(input: UnlockInput): UnlockAdvice {
  const locked = input.roster.filter((e) => !e.unlocked);

  // Mode squads with a locked character in a place: that character is needed there.
  const modeUses = new Map<string, string[]>();
  for (const tier of input.tiers) {
    for (const q of checkTier(tier, input.roster).squads) {
      for (const slot of q.slots) {
        if (!slot || slot.entry.unlocked) continue;
        const list = modeUses.get(slot.entry.id) ?? [];
        list.push(`${tier.mode} · ${t(tier.name)}`);
        modeUses.set(slot.entry.id, list);
      }
    }
  }

  const values = locked.map((e) => input.recs.get(e.id)?.value ?? 0);
  const topValue = Math.max(0, ...values);

  const picks: UnlockPick[] = [];
  const blocked: UnlockPick[] = [];
  let others = 0;
  for (const entry of locked) {
    const rec = input.recs.get(entry.id);
    const next = input.nextStars.get(entry.id);
    const source = input.sourceOf(entry);
    const offers = entry.shardItemId ? (input.offers.get(entry.shardItemId) ?? []) : [];
    const offer = offers.find((o) => o.live) ?? offers[0];
    const modes = [...new Set(modeUses.get(entry.id) ?? [])];
    const reasons: UnlockReason[] = [];

    for (const team of rec?.teams ?? []) {
      if (team.completes) {
        reasons.push({ kind: 'completes', text: t('completa {name}', { name: team.name }) });
      } else if (team.nearlyCompletes) {
        reasons.push({
          kind: 'nearly',
          text: t('{name}: dopo ne manca 1', { name: team.name }),
        });
      }
    }
    const plainTeams = (rec?.teams ?? []).filter((x) => !x.completes && !x.nearlyCompletes);
    if (plainTeams.length) {
      reasons.push({
        kind: 'team',
        text: t('nei team {list}', {
          list: plainTeams
            .slice(0, 2)
            .map((x) => x.name)
            .join(', '),
        }),
      });
    }
    if (rec?.key) reasons.push({ kind: 'key', text: t('personaggio chiave') });
    if (modes.length) {
      reasons.push({
        kind: 'mode',
        text: t('serve in {list}', { list: modes.slice(0, 2).join(', ') }),
      });
    }
    const progress = next && next.needed ? Math.min(1, next.owned / next.needed) : 0;
    // Partial shards show in the page's progress bar; only a ready unlock is a reason.
    if (next?.ready) reasons.push({ kind: 'shards', text: t('hai già gli shard') });
    if (offer?.live) reasons.push({ kind: 'event', text: t('evento in corso con i suoi shard') });

    const useful = reasons.some((r) => r.kind !== 'shards' && r.kind !== 'event');
    if (!useful && progress < 0.25 && !offer?.live) {
      others++;
      continue;
    }

    const team = topValue ? (rec?.value ?? 0) / topValue : 0;
    const factor = source ? SOURCE_FACTOR[source.status] : 1;
    // Usefulness first; collected shards multiply it, and count a little on their own.
    const use =
      W.team * team +
      (W.mode * Math.min(modes.length, MAX_MODES)) / MAX_MODES +
      (rec?.key ? W.key : 0);
    const score =
      (use * (1 + progress) + W.shards * progress + (offer?.live ? W.event : 0)) / factor;
    const pick: UnlockPick = { entry, score, reasons, next, source, offer, modes };
    (isObtainableNow(source) ? picks : blocked).push(pick);
  }
  const byScore = (a: UnlockPick, b: UnlockPick) =>
    b.score - a.score || b.entry.power - a.entry.power;
  return { picks: picks.sort(byScore), blocked: blocked.sort(byScore), others };
}
