import { t } from '../i18n/i18n';
import { EventInfo } from '../models';
import { eventProgress, formatTimeLeft } from './event.utils';

/** Events ending within this many hours with tiers left count as at risk. */
export const RISK_HOURS = 48;

export type EventTodoKind = 'claim' | 'risk' | 'idle';

export interface EventTodo {
  kind: EventTodoKind;
  event: EventInfo;
  text: string;
  /** Seconds to the end, for ordering. */
  left: number;
}

/** "5, 6" from [5, 6]. */
const tiers = (list: number[]) => [...list].sort((a, b) => a - b).join(', ');

/**
 * What the running events still ask of the player: rewards reached but not claimed, events
 * ending soon with tiers left, events the player qualifies for but has not started.
 */
export function eventTodos(
  events: EventInfo[],
  qualifies: (id: string) => boolean,
  nowMs = Date.now(),
): EventTodo[] {
  const now = nowMs / 1000;
  const out: EventTodo[] = [];
  for (const event of events) {
    const p = eventProgress(event);
    if (!p) continue;
    const left = event.endTime - now;
    const claim = p.claimableTiers ?? [];
    const premium = p.claimableTiersPremium ?? [];
    if (claim.length || premium.length) {
      const parts: string[] = [];
      if (claim.length) {
        const list = tiers(claim);
        parts.push(
          claim.length === 1
            ? t('soglia {list} da riscuotere', { list })
            : t('soglie {list} da riscuotere', { list }),
        );
      }
      if (premium.length) {
        const list = tiers(premium);
        parts.push(
          premium.length === 1
            ? t('premium della soglia {list}', { list })
            : t('premium delle soglie {list}', { list }),
        );
      }
      out.push({ kind: 'claim', event, left, text: parts.join(' · ') });
    }
    if (!qualifies(event.id)) continue;
    const maxTier = Object.keys(
      (event.milestone ?? event.blitz ?? event.tower)?.brackets?.[0]?.objective?.tiers ?? {},
    ).length;
    const done = maxTier > 0 && (p.completedTier ?? 0) >= maxTier;
    if (done) continue;
    if (!p.points) {
      out.push({
        kind: 'idle',
        event,
        left,
        text: t('Non hai ancora fatto punti · finisce tra {t}', {
          t: formatTimeLeft(event.endTime),
        }),
      });
    } else if (left < RISK_HOURS * 3600) {
      const where = maxTier
        ? t('soglia {a} di {b}', { a: p.completedTier ?? 0, b: maxTier })
        : t('soglia {a}', { a: p.completedTier ?? 0 });
      out.push({
        kind: 'risk',
        event,
        left,
        text: t('Finisce tra {t} · sei alla {where}', {
          t: formatTimeLeft(event.endTime),
          where,
        }),
      });
    }
  }
  return out.sort((a, b) => a.left - b.left);
}
