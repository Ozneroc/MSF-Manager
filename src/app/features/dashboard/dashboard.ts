import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdvisorStore } from '../../core/state/advisor.store';
import { FarmingStore } from '../../core/state/farming.store';
import { PlayerStore } from '../../core/state/player.store';
import { TODAY_LABELS, TodayKind, todayItems } from '../../core/state/today';
import { TeamPlan } from '../../core/state/team-plans';
import { ColorBar, ColorPatch } from '../../shared/ui/color-bar';
import { Icon } from '../../shared/ui/icon';
import { RosterStore } from '../../core/state/roster.store';
import { EVENT_TYPE_LABELS, eventProgress, formatTimeLeft } from '../../core/state/event.utils';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { CharacterAvatar } from '../../shared/ui/character-avatar';
import { GearBadge } from '../../shared/ui/gear-badge';
import { ProgressBar } from '../../shared/ui/progress-bar';
import { StarRating } from '../../shared/ui/star-rating';
import { StatTile } from '../../shared/ui/stat-tile';

import { DataStatus } from './data-status/data-status';
import { NewsCard } from './news-card/news-card';
import { lang, locale } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';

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
    CharacterAvatar,
    StarRating,
    GearBadge,
    ProgressBar,
    ColorBar,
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
  protected readonly focusPlans = this.advisor.focusPlans;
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

  protected readonly typeLabels = EVENT_TYPE_LABELS;
  protected readonly progressOf = eventProgress;
  protected readonly timeLeft = formatTimeLeft;

  protected patches(plan: TeamPlan): ColorPatch[] {
    return plan.members.map((m) => ({
      share: m.share,
      done: m.done,
      missing: !m.member.entry?.unlocked,
      label: `${m.member.name}: ${(m.share * 100).toFixed(0)}%`,
    }));
  }

  constructor() {
    this.player.load();
    this.roster.load();
    this.advisor.load();
    effect(() => this.advisor.ensurePotentials());
  }
}
