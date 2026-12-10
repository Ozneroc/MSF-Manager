import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { lang, locale, t, tPlural } from '../../../core/i18n/i18n';
import { TPipe } from '../../../core/i18n/t.pipe';
import { AdvisorStore } from '../../../core/state/advisor.store';
import { CharChange, baseline, changes, stalled } from '../../../core/state/history';
import { HistoryStore } from '../../../core/state/history.store';
import { isoLabel } from '../../../core/state/tier-check';
import { RosterStore } from '../../../core/state/roster.store';
import { CompactNumberPipe } from '../../../shared/pipes/compact-number.pipe';
import { LineChart, LinePoint } from '../../../shared/ui/line-chart';
import { StatTile } from '../../../shared/ui/stat-tile';

const PERIODS = [7, 30, 90] as const;
type Period = (typeof PERIODS)[number];
/** A character unchanged this long, while still worth developing, is "stalled". */
const STALL_DAYS = 28;
const MAX_CHANGES = 12;

/** The roster over time from the snapshots kept in this browser. */
@Component({
  selector: 'app-progress-history',
  imports: [TPipe, RouterLink, LineChart, StatTile, CompactNumberPipe],
  templateUrl: './progress-history.html',
  styleUrl: './progress-history.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressHistory {
  private readonly history = inject(HistoryStore);
  private readonly roster = inject(RosterStore);
  private readonly advisor = inject(AdvisorStore);

  protected readonly periods = PERIODS;
  protected readonly period = signal<Period>(30);
  protected readonly stallDays = STALL_DAYS;

  protected readonly list = this.history.list;
  private readonly last = computed(() => this.list().at(-1));
  protected readonly base = computed(() => baseline(this.list(), this.period()));

  protected readonly points = computed<LinePoint[]>(() => {
    const from = this.base()?.day ?? '';
    return this.list()
      .filter((s) => s.day >= from)
      .map((s) => ({ day: s.day, value: s.power }));
  });

  protected readonly gained = computed(() => {
    const b = this.base();
    const l = this.last();
    return b && l ? { power: l.power - b.power, unlocked: l.unlocked - b.unlocked } : undefined;
  });

  protected readonly changes = computed<CharChange[]>(() => {
    const b = this.base();
    const l = this.last();
    return b && l ? changes(b, l, this.roster.entries()) : [];
  });
  protected readonly maxChanges = MAX_CHANGES;

  protected readonly stalled = computed(() => {
    const wanted = [...this.advisor.byId().values()].map((r) => r.entry).filter((e) => e.unlocked);
    return stalled(this.list(), wanted, STALL_DAYS);
  });

  constructor() {
    this.history.load();
    this.advisor.load();
  }

  protected readonly compact = (n: number) =>
    new Intl.NumberFormat(locale(), { notation: 'compact', maximumFractionDigits: 2 }).format(n);

  protected readonly day = (d: string) => {
    lang();
    return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' }).format(
      new Date(`${d}T12:00:00`),
    );
  };

  protected periodLabel(p: Period): string {
    lang();
    return tPlural(p, 'un giorno', '{n} giorni');
  }

  protected stepLabel(s: CharChange['steps'][number]): string {
    switch (s.kind) {
      case 'unlocked':
        return t('sbloccato');
      case 'level':
        return t('liv. {a} → {b}', { a: s.from, b: s.to });
      case 'gear':
        return `G${s.from} → G${s.to}`;
      case 'yellow':
        return `${s.from}★ → ${s.to}★`;
      case 'red':
        return t('{a} → {b} rosse', { a: s.from, b: s.to });
      case 'diamonds':
        return t('{a} → {b} diamanti', { a: s.from, b: s.to });
      case 'iso':
        return `ISO ${isoLabel(s.from)} → ${isoLabel(s.to)}`;
    }
  }
}
