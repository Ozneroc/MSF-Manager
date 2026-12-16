import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdvisorStore } from '../../core/state/advisor.store';
import { FarmingStore } from '../../core/state/farming.store';
import { PlayerStore } from '../../core/state/player.store';
import { TODAY_LABELS, TodayKind, todayItems } from '../../core/state/today';
import { Icon } from '../../shared/ui/icon';
import { RosterStore } from '../../core/state/roster.store';
import {
  EVENT_TYPE_LABELS,
  eventGroup,
  eventProgress,
  formatTimeLeft,
} from '../../core/state/event.utils';
import { eventTodos } from '../../core/state/todo';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { ProgressBar } from '../../shared/ui/progress-bar';
import { StatTile } from '../../shared/ui/stat-tile';

import { DataStatus } from './data-status/data-status';
import { NewsCard } from './news-card/news-card';
import { lang, locale } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';

const URGENT_MAX = 4;
const EVENTS_MAX = 5;

@Component({
  selector: 'app-dashboard',
  imports: [
    TPipe,
    NewsCard,
    DataStatus,
    RouterLink,
    DecimalPipe,
    CompactNumberPipe,
    StatTile,
    ProgressBar,
    Icon,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  protected readonly player = inject(PlayerStore);
  protected readonly roster = inject(RosterStore);
  protected readonly farming = inject(FarmingStore);
  private readonly advisor = inject(AdvisorStore);

  protected readonly todayLabels = TODAY_LABELS;
  /** Dateline of the page, in the current language. */
  protected readonly dateline = computed(() => {
    lang();
    return new Intl.DateTimeFormat(locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date());
  });
  /** Free progress is the action to take now (magenta); the rest are plain steps. */
  protected readonly tones: Record<TodayKind, string | null> = {
    promote: 'act',
    'goal-ready': 'act',
    upgrade: null,
    stars: 'quiet',
    unlock: 'quiet',
  };
  protected readonly lang = lang;
  protected readonly today = computed(() =>
    todayItems(this.farming.plans(), this.farming.promotions(), this.advisor.recommendations()),
  );
  protected readonly todayStatus = this.farming.status;
  protected readonly focusNames = computed(() =>
    this.advisor
      .focusPlans()
      .map((p) => p.team.name)
      .join(', '),
  );
  protected readonly frontier = computed(() => this.advisor.progression().frontier);

  /** Rewards to claim and events about to end: the first thing to do. */
  protected readonly urgent = computed(() => {
    lang();
    const own = this.player.ownEventIds();
    return eventTodos(this.player.activeEvents(), (id) => own.has(id))
      .filter((x) => x.kind === 'claim' || x.kind === 'risk')
      .slice(0, URGENT_MAX);
  });
  /** The events ending first; the Events page has the rest. */
  protected readonly activeEvents = computed(() =>
    [...this.player.activeEvents()].sort((a, b) => a.endTime - b.endTime).slice(0, EVENTS_MAX),
  );
  protected readonly groupOf = eventGroup;

  protected readonly typeLabels = EVENT_TYPE_LABELS;
  protected readonly progressOf = eventProgress;
  protected readonly timeLeft = formatTimeLeft;

  constructor() {
    this.player.load();
    this.roster.load();
    this.advisor.load();
    effect(() => this.advisor.ensurePotentials());
  }
}
