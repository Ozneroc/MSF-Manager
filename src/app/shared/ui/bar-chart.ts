import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TPipe } from '../../core/i18n/t.pipe';
import { BarDatum } from '../../core/state/charts';

interface Tip {
  datum: BarDatum;
  x: number;
  y: number;
}

/**
 * One-series bar chart in cyan ink: rows (bars from the left, value at the tip) or columns
 * (a histogram, value on the cap of the peak or of every column). Every bar shows its value
 * on hover and focus; the same numbers sit in the table under it.
 */
@Component({
  selector: 'app-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TPipe],
  templateUrl: './bar-chart.html',
  styleUrl: './bar-chart.scss',
  host: { '[class.columns]': "orientation() === 'column'" },
})
export class BarChart {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly data = input.required<BarDatum[]>();
  /** Accessible name of the chart. */
  readonly caption = input.required<string>();
  readonly orientation = input<'row' | 'column'>('row');
  readonly format = input<(n: number) => string>((n) => n.toLocaleString());
  /** Columns only: print the value on every cap, or only on the highest. */
  readonly capLabels = input<'all' | 'peak'>('peak');
  /** Table headers. */
  readonly nameHeader = input('');
  readonly valueHeader = input('');

  protected readonly max = computed(() => Math.max(1, ...this.data().map((d) => d.value)));
  protected readonly peak = computed(() => {
    const max = this.max();
    return this.data().find((d) => d.value === max)?.key;
  });
  protected readonly hasDetail = computed(() => this.data().some((d) => d.detail));
  protected readonly tip = signal<Tip | null>(null);

  protected show(datum: BarDatum, event: Event): void {
    const slot = (event.currentTarget as HTMLElement).querySelector('.bar') as HTMLElement;
    const box = slot.getBoundingClientRect();
    const own = this.host.nativeElement.getBoundingClientRect();
    const column = this.orientation() === 'column';
    this.tip.set({
      datum,
      x: (column ? box.left + box.width / 2 : box.right) - own.left,
      y: box.top - own.top,
    });
  }

  protected hide(): void {
    this.tip.set(null);
  }
}
