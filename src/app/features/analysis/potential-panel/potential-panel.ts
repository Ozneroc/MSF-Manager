import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PotentialRow, PotentialSummary, topBy } from '../../../core/state/insights';
import { t } from '../../../core/i18n/i18n';
import { CompactNumberPipe, formatNumber } from '../../../shared/pipes/compact-number.pipe';
import { ProgressBar } from '../../../shared/ui/progress-bar';
import { StatTile } from '../../../shared/ui/stat-tile';
import { TPipe } from '../../../core/i18n/t.pipe';

/** Where the strongest characters' power can still grow — with and without shards. */
@Component({
  selector: 'app-potential-panel',
  imports: [TPipe, RouterLink, CompactNumberPipe, ProgressBar, StatTile],
  templateUrl: './potential-panel.html',
  styleUrl: './potential-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PotentialPanel {
  readonly summary = input.required<PotentialSummary>();

  protected readonly share = computed(() => {
    const s = this.summary();
    return s.max ? Math.round((s.current / s.max) * 100) : 0;
  });
  protected readonly tiles = computed(() => {
    const s = this.summary();
    const n = (v: number) => formatNumber(v, 'compact');
    return [
      {
        label: t('Potenza / possibile'),
        value: `${n(s.current)} / ${n(s.max)}`,
        hint: t('{p}% del max per il tuo livello', { p: this.share() }),
      },
      {
        label: t('Senza shard'),
        value: `+${n(s.withoutShards)}`,
        hint: t('livelli, gear, abilità, ISO-8'),
      },
      { label: t('Con le stelle'), value: `+${n(s.fromStars)}`, hint: t('servono shard') },
    ];
  });
  protected readonly ceiling = computed(() => topBy(this.summary().rows, (r) => r.max));
  protected readonly upgrades = computed(() => topBy(this.summary().rows, (r) => r.withoutShards));
  protected readonly stars = computed(() => topBy(this.summary().rows, (r) => r.fromStars, 5));

  protected pct(row: PotentialRow): number {
    return Math.round(row.share * 100);
  }
}
