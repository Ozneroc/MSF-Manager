import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { TPipe } from '../../core/i18n/t.pipe';
import { ScatterPoint, niceTicks } from '../../core/state/charts';

const HEIGHT = 320;
const PAD = { top: 12, right: 12, bottom: 30, left: 52 };
/** The pointer finds the nearest dot within this many pixels. */
const HIT = 24;

interface Placed extends ScatterPoint {
  cx: number;
  cy: number;
}

/** A stable small offset per key, so dots sharing an x value spread out without moving. */
function jitter(key: string): number {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((h >>> 0) % 1000) / 1000 - 0.5;
}

/** Integer ticks over [min, max]: every value when few, otherwise a round step. */
function intTicks(min: number, max: number): number[] {
  const range = max - min;
  const step = range <= 12 ? 1 : ([2, 5, 10, 20, 25, 50].find((s) => range / s <= 10) ?? 100);
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max; v += step) ticks.push(v);
  return ticks;
}

/**
 * One-series scatter chart in cyan ink: a dot per item, y from zero, x over the values'
 * range. The nearest dot answers the pointer; each dot is focusable and opens its link.
 */
@Component({
  selector: 'app-scatter-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TPipe],
  templateUrl: './scatter-chart.html',
  styleUrl: './scatter-chart.scss',
})
export class ScatterChart {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly router = inject(Router);

  readonly points = input.required<ScatterPoint[]>();
  /** Accessible name of the chart. */
  readonly caption = input.required<string>();
  readonly xLabel = input('');
  readonly yLabel = input('');
  readonly xFormat = input<(n: number) => string>((n) => String(n));
  readonly yFormat = input<(n: number) => string>((n) => n.toLocaleString());

  protected readonly height = HEIGHT;
  protected readonly pad = PAD;
  protected readonly width = signal(600);
  protected readonly active = signal<Placed | null>(null);

  private readonly xDomain = computed(() => {
    const xs = this.points().map((p) => p.x);
    return xs.length ? [Math.min(...xs), Math.max(...xs)] : [0, 1];
  });
  protected readonly yTicks = computed(() =>
    niceTicks(Math.max(0, ...this.points().map((p) => p.y))),
  );
  protected readonly xTicks = computed(() => {
    const [min, max] = this.xDomain();
    return intTicks(min, max);
  });

  /** Pixel position of an x value; half a step of air on both sides. */
  protected readonly xScale = computed(() => {
    const [min, max] = this.xDomain();
    const plot = this.width() - PAD.left - PAD.right;
    const span = max - min + 1;
    return (x: number) => PAD.left + ((x - min + 0.5) / span) * plot;
  });
  protected readonly yScale = computed(() => {
    const ticks = this.yTicks();
    const top = ticks[ticks.length - 1] || 1;
    const plot = HEIGHT - PAD.top - PAD.bottom;
    return (y: number) => PAD.top + plot - (y / top) * plot;
  });

  protected readonly placed = computed<Placed[]>(() => {
    const [min, max] = this.xDomain();
    const band = (this.width() - PAD.left - PAD.right) / (max - min + 1);
    const spread = Math.min(band * 0.6, 28);
    const x = this.xScale();
    const y = this.yScale();
    return this.points().map((p) => ({
      ...p,
      cx: x(p.x) + jitter(p.key) * spread,
      cy: y(p.y),
    }));
  });

  /** The table lists the strongest first. */
  protected readonly rows = computed(() => [...this.points()].sort((a, b) => b.y - a.y));

  constructor() {
    const observer = new ResizeObserver(([entry]) =>
      this.width.set(Math.max(280, Math.round(entry.contentRect.width))),
    );
    observer.observe(this.host.nativeElement);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  protected track(event: PointerEvent): void {
    const svg = event.currentTarget as SVGSVGElement;
    const box = svg.getBoundingClientRect();
    const px = event.clientX - box.left;
    const py = event.clientY - box.top;
    let best: Placed | null = null;
    let bestD = HIT * HIT;
    for (const p of this.placed()) {
      const d = (p.cx - px) ** 2 + (p.cy - py) ** 2;
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    this.active.set(best);
  }

  protected open(p: ScatterPoint | null): void {
    if (p?.link) void this.router.navigate(p.link);
  }
}
