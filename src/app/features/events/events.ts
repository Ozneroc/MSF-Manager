import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { EventInfo } from '../../core/models';
import {
  EVENT_GROUP_LABELS,
  EVENT_GROUPS,
  EVENT_TYPE_LABELS,
  EventGroup,
  eventGroup,
  eventProgress,
  formatTimeLeft,
} from '../../core/state/event.utils';
import { shardOffers } from '../../core/state/event-rewards';
import { PlayerStore } from '../../core/state/player.store';
import { RosterStore } from '../../core/state/roster.store';
import { ShardDropsStore } from '../../core/state/shard-drops.store';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { ProgressBar } from '../../shared/ui/progress-bar';
import { t } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';
import { Icon } from '../../shared/ui/icon';
import { LDatePipe } from '../../core/i18n/ldate.pipe';

@Component({
  selector: 'app-events',
  imports: [Icon, LDatePipe, TPipe, CompactNumberPipe, ProgressBar],
  templateUrl: './events.html',
  styleUrl: './events.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Events {
  protected readonly store = inject(PlayerStore);
  private readonly roster = inject(RosterStore);
  private readonly drops = inject(ShardDropsStore);

  /** "Shuri +60, Okoye fino a 15 casuali" per event id: the shards its reward tiers give. */
  protected readonly shards = computed(() => {
    const byShard = new Map(
      this.roster.entries().flatMap((e) => (e.shardItemId ? [[e.shardItemId, e.name]] : [])),
    );
    const result = new Map<string, string[]>();
    // Event campaigns: whose shards drop in the nodes of the campaigns the event runs.
    for (const drop of this.drops.drops().nodes) {
      const name = byShard.get(drop.itemId);
      if (!name || drop.episodicType === 'campaign') continue;
      for (const event of this.store.allEvents()) {
        const ep = event.episodic;
        if (!ep || !(ep.ids?.includes(drop.episodicId) || ep.id === drop.episodicId)) continue;
        const amount = drop.random
          ? t('fino a {n} casuali', { n: drop.amount })
          : `+${drop.amount}`;
        const text = t('{name} {amount} in {node}', { name, amount, node: drop.node });
        result.set(event.id, [...(result.get(event.id) ?? []), text]);
      }
    }
    for (const [itemId, offers] of shardOffers(this.store.allEvents(), new Set(byShard.keys()))) {
      for (const o of offers) {
        const parts = [
          o.guaranteed ? `+${o.guaranteed}` : '',
          o.premium ? `+${o.premium} premium` : '',
          o.possible ? t('fino a {n} casuali', { n: o.possible }) : '',
        ].filter(Boolean);
        const text = `${byShard.get(itemId)} ${parts.join(', ')}`;
        result.set(o.event.id, [...(result.get(o.event.id) ?? []), text]);
      }
    }
    return result;
  });

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  /** The family picked in the filter row (`?tipo=`), or every family. */
  protected readonly filter = toSignal(
    this.route.queryParamMap.pipe(map((q) => (q.get('tipo') as EventGroup | null) ?? 'all')),
    { initialValue: 'all' as EventGroup | 'all' },
  );

  /** Families with at least one event, each with its running and upcoming events. */
  protected readonly groups = computed(() => {
    const ids: EventGroup[] = [...EVENT_GROUPS.map((g) => g.id), 'other'];
    const of = (list: EventInfo[], id: EventGroup) => list.filter((e) => eventGroup(e.type) === id);
    return ids
      .map((id) => ({
        id,
        label: EVENT_GROUP_LABELS[id],
        active: of(this.store.activeEvents(), id),
        upcoming: of(this.store.upcomingEvents(), id),
      }))
      .map((g) => ({
        ...g,
        // The type chip only tells events apart in a family that mixes types (raid / season).
        mixed: new Set([...g.active, ...g.upcoming].map((e) => e.type)).size > 1,
      }))
      .filter((g) => g.active.length + g.upcoming.length > 0);
  });

  protected readonly total = computed(
    () => this.store.activeEvents().length + this.store.upcomingEvents().length,
  );

  protected readonly shown = computed(() => {
    const f = this.filter();
    const groups = this.groups();
    return f === 'all' || !groups.some((g) => g.id === f)
      ? groups
      : groups.filter((g) => g.id === f);
  });

  protected readonly typeLabels = EVENT_TYPE_LABELS;
  protected readonly progressOf = eventProgress;
  protected readonly timeLeft = formatTimeLeft;

  constructor() {
    this.store.load();
    this.roster.load();
    this.drops.load();
  }

  protected pick(id: EventGroup | 'all'): void {
    void this.router.navigate([], {
      queryParams: { tipo: id === 'all' ? null : id },
      replaceUrl: true,
    });
  }

  protected qualifies(id: string): boolean {
    return this.store.ownEventIds().has(id);
  }
}
