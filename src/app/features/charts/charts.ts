import { ProgressHistory } from './progress-history/progress-history';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { lang, t, tPlural } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';
import { MAX_YELLOW_STARS } from '../../core/state/game-rules';
import {
  BarDatum,
  PowerAxis,
  gearRange,
  histogram,
  powerByOrigin,
  powerScatter,
  powerTop,
} from '../../core/state/charts';
import { RosterStore } from '../../core/state/roster.store';
import { formatNumber } from '../../shared/pipes/compact-number.pipe';
import { BarChart } from '../../shared/ui/bar-chart';
import { ScatterChart } from '../../shared/ui/scatter-chart';
import { viewParam } from '../../shared/view-param';

const TOP = 15;
const MAX_RED_STARS = 7;

const characters = (n: number) => tPlural(n, '{n} personaggio', '{n} personaggi');

/** The roster drawn: power of the strongest, power per origin, gear tiers and stars. */
@Component({
  selector: 'app-charts',
  imports: [ProgressHistory, TPipe, BarChart, ScatterChart],
  templateUrl: './charts.html',
  styleUrl: './charts.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Charts {
  private readonly roster = inject(RosterStore);

  /** One part at a time: progress over time, power, distribution of gear and stars. */
  protected readonly view = viewParam(['andamento', 'potenza', 'distribuzione'] as const);
  protected readonly views = [
    { id: 'andamento' as const, label: 'Andamento' },
    { id: 'potenza' as const, label: 'Potenza' },
    { id: 'distribuzione' as const, label: 'Distribuzione' },
  ];

  protected readonly top = TOP;
  protected readonly status = this.roster.status;
  protected readonly compact = (n: number) => formatNumber(n, 'compact');
  protected readonly full = (n: number) => formatNumber(n);

  /** What the scatter chart puts power against. */
  protected readonly axis = signal<PowerAxis>('gear');
  protected readonly axes = computed(() => {
    lang();
    return [
      { id: 'gear' as const, label: t('Gear'), format: (n: number) => `G${n}` },
      { id: 'level' as const, label: t('Livello'), format: (n: number) => String(n) },
      { id: 'stars' as const, label: t('Stelle'), format: (n: number) => `${n}★` },
    ];
  });
  protected readonly axisInfo = computed(() => this.axes().find((a) => a.id === this.axis())!);
  protected readonly scatter = computed(() => powerScatter(this.roster.entries(), this.axis()));

  protected readonly power = computed(() => powerTop(this.roster.entries(), TOP));

  protected readonly origins = computed<BarDatum[]>(() => {
    lang();
    return powerByOrigin(this.roster.entries()).map((o) => ({
      key: o.origin,
      label: o.origin,
      value: o.power,
      detail: characters(o.count),
    }));
  });

  protected readonly gear = computed<BarDatum[]>(() => {
    const roster = this.roster.entries();
    const [from, to] = gearRange(roster);
    return histogram(roster, (e) => e.gearTier, from, to).map((b) => ({
      key: `g${b.at}`,
      label: `G${b.at}`,
      value: b.count,
    }));
  });

  protected readonly yellow = computed(() => this.stars((e) => e.yellowStars, 1, MAX_YELLOW_STARS));
  protected readonly red = computed(() => this.stars((e) => e.redStars, 0, MAX_RED_STARS));

  private stars(value: Parameters<typeof histogram>[1], from: number, to: number): BarDatum[] {
    return histogram(this.roster.entries(), value, from, to).map((b) => ({
      key: `s${b.at}`,
      label: `${b.at}★`,
      value: b.count,
    }));
  }

  /** Table header texts, translated when the language changes. */
  protected readonly headers = computed(() => {
    lang();
    return {
      character: t('Personaggio'),
      origin: t('Origine'),
      power: t('Potenza'),
      count: t('Personaggi'),
      tier: t('Gear'),
      stars: t('Stelle'),
    };
  });

  constructor() {
    this.roster.load();
  }
}
