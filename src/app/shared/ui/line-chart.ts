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
import { TPipe } from '../../core/i18n/t.pipe';

export interface LinePoint {
  /** "2026-12-10". */
  day: string;
  value: number;
}

const HEIGHT = 240;
const PAD = { top: 16, right: 16, bottom: 28, left: 60 };

const dayMs = (day: string) => new Date(`${day}T12:00:00`).getTime();

/** About four round ticks over [min, max], not forced to zero: a line shows change. */
function rangeTicks(min: number, max: number): number[] {
  if (max <= min) return [min];
  const raw = (max - min) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) ?? 10) * mag;
  const ticks: number[] = [];
  for (let v = Math.floor(min / step) * step; v <= max + step / 2; v += step) ticks.push(v);
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

/**
 * One series over time in cyan ink, x by date, y over the values' range (not from zero).
 * The last value is written at the tip; the nearest point answers the pointer and the keys.
 */
@Component({
  selector: 'app-line-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TPipe],
  templateUrl: './line-chart.html',
  styleUrl: './line-chart.scss',
})
export class LineChart {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly points = input.required<LinePoint[]>();
  readonly caption = input.required<string>();
  readonly valueHeader = input('');
  readonly format = input<(n: number) => string>((n) => n.toLocaleString());
  readonly dayFormat = input<(day: string) => string>((d) => d);

  protected readonly height = HEIGHT;
  protected readonly pad = PAD;
  protected readonly width = signal(600);
  protected readonly active = signal<number | null>(null);

  protected readonly ticks = computed(() => {
    const vs = this.points().map((p) => p.value);
    return vs.length ? rangeTicks(Math.min(...vs), Math.max(...vs)) : [0];
  });

  private readonly x = computed(() => {
    const ps = this.points();
    const first = ps.length ? dayMs(ps[0].day) : 0;
    const span = ps.length > 1 ? dayMs(ps[ps.length - 1].day) - first : 1;
    const plot = this.width() - PAD.left - PAD.right;
    return (day: string) => PAD.left + ((dayMs(day) - first) / (span || 1)) * plot;
  });

  protected readonly y = computed(() => {
    const t = this.ticks();
    const lo = t[0];
    const hi = t[t.length - 1] === lo ? lo + 1 : t[t.length - 1];
    const plot = HEIGHT - PAD.top - PAD.bottom;
    return (v: number) => PAD.top + plot - ((v - lo) / (hi - lo)) * plot;
  });

  protected readonly placed = computed(() =>
    this.points().map((p) => ({ ...p, cx: this.x()(p.day), cy: this.y()(p.value) })),
  );

  protected readonly path = computed(() =>
    this.placed()
      .map((p, i) => `${i ? 'L' : 'M'}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`)
      .join(' '),
  );

  /** First, middle and last dates under the axis. */
  protected readonly dayTicks = computed(() => {
    const ps = this.placed();
    if (ps.length < 2) return ps;
    return [ps[0], ps[Math.floor((ps.length - 1) / 2)], ps[ps.length - 1]];
  });

  protected readonly last = computed(() => this.placed().at(-1));
  protected readonly current = computed(() => {
    const i = this.active();
    return i === null ? undefined : this.placed()[i];
  });
  protected readonly rows = computed(() => [...this.points()].reverse());

  constructor() {
    const observer = new ResizeObserver(([entry]) =>
      this.width.set(Math.max(280, Math.round(entry.contentRect.width))),
    );
    observer.observe(this.host.nativeElement);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  protected track(event: PointerEvent): void {
    const box = (event.currentTarget as SVGSVGElement).getBoundingClientRect();
    const px = event.clientX - box.left;
    let best = -1;
    let bestD = Infinity;
    this.placed().forEach((p, i) => {
      const d = Math.abs(p.cx - px);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    this.active.set(best < 0 ? null : best);
  }

  protected step(event: KeyboardEvent): void {
    const n = this.points().length;
    if (!n) return;
    const i = this.active() ?? n - 1;
    if (event.key === 'ArrowLeft') this.active.set(Math.max(0, i - 1));
    else if (event.key === 'ArrowRight') this.active.set(Math.min(n - 1, i + 1));
    else return;
    event.preventDefault();
  }
}
