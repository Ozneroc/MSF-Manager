import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { lang } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';
import { AdvisorStore } from '../../core/state/advisor.store';
import { eventGroup } from '../../core/state/event.utils';
import { FarmingStore } from '../../core/state/farming.store';
import { ModeTiersStore } from '../../core/state/mode-tiers.store';
import { PlayerStore } from '../../core/state/player.store';
import { RosterStore } from '../../core/state/roster.store';
import { TierStatus, checkTier, farmSummary } from '../../core/state/tier-check';
import { TODAY_LABELS, todayItems } from '../../core/state/today';
import { eventTodos } from '../../core/state/todo';
import { Icon } from '../../shared/ui/icon';
import { StatTile } from '../../shared/ui/stat-tile';

/**
 * Everything the game data says is still to do, most urgent first: rewards to claim, events
 * ending or not started, characters ready to promote, mode tiers not covered yet.
 */
@Component({
  selector: 'app-todo',
  imports: [TPipe, RouterLink, Icon, StatTile],
  templateUrl: './todo.html',
  styleUrl: './todo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Todo {
  private readonly player = inject(PlayerStore);
  private readonly roster = inject(RosterStore);
  private readonly farming = inject(FarmingStore);
  private readonly advisor = inject(AdvisorStore);
  private readonly modeTiers = inject(ModeTiersStore);

  protected readonly eventsStatus = this.player.status;
  protected readonly farmingStatus = this.farming.status;
  protected readonly rosterStatus = this.roster.status;
  protected readonly labels = TODAY_LABELS;
  protected readonly summary = farmSummary;

  private readonly events = computed(() => {
    lang();
    const own = this.player.ownEventIds();
    return eventTodos(this.player.activeEvents(), (id) => own.has(id));
  });
  protected readonly claims = computed(() => this.events().filter((x) => x.kind === 'claim'));
  protected readonly running = computed(() => this.events().filter((x) => x.kind !== 'claim'));

  protected readonly ready = computed(() => {
    lang();
    return todayItems(
      this.farming.plans(),
      this.farming.promotions(),
      this.advisor.recommendations(),
    ).filter((x) => x.kind === 'promote' || x.kind === 'goal-ready');
  });

  /** Per mode, the first tier not covered yet. */
  protected readonly modes = computed<TierStatus[]>(() => {
    lang();
    const roster = this.roster.entries();
    const seen = new Set<string>();
    const out: TierStatus[] = [];
    for (const tier of this.modeTiers.tiers()) {
      if (seen.has(tier.mode)) continue;
      const s = checkTier(tier, roster);
      if (s.ready.length >= tier.count) continue;
      seen.add(tier.mode);
      out.push(s);
    }
    return out;
  });

  protected readonly groupOf = eventGroup;

  constructor() {
    this.player.load();
    this.roster.load();
    this.advisor.load();
    this.modeTiers.load();
  }
}
