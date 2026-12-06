import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { t } from '../../core/i18n/i18n';

const SLOTS = [0, 1, 2, 3, 4, 5, 6];

/** Yellow stars on top, red stars below, diamonds after the red row; unearned stars stay unprinted. */
@Component({
  selector: 'app-star-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'img', '[attr.aria-label]': 'label()' },
  template: `
    <span class="row">
      @for (i of slots; track i) {
        <svg viewBox="0 0 20 20" class="star yellow" [class.on]="i < yellow()">
          <path [attr.d]="star" />
        </svg>
      }
    </span>
    <span class="row">
      @for (i of slots; track i) {
        <svg viewBox="0 0 20 20" class="star red" [class.on]="i < red()">
          <path [attr.d]="star" />
        </svg>
      }
      @for (d of diamondSlots(); track $index) {
        <svg viewBox="0 0 20 20" class="star diamond"><path [attr.d]="diamond" /></svg>
      }
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      gap: 1px;
      line-height: 0;
    }
    .row {
      display: flex;
      gap: 1px;
    }
    .star {
      width: var(--star-size, 11px);
      height: var(--star-size, 11px);
      fill: none;
      stroke: var(--star-off);
      stroke-width: 1.4;
    }
    .yellow.on {
      fill: var(--star-yellow);
      stroke: color-mix(in srgb, var(--star-yellow) 60%, var(--ink));
    }
    .red.on {
      fill: var(--star-red);
      stroke: var(--star-red);
    }
    .diamond {
      margin-left: 2px;
      fill: var(--diamond);
      stroke: var(--diamond);
    }
  `,
})
export class StarRating {
  readonly yellow = input(0);
  readonly red = input(0);
  readonly diamonds = input(0);

  protected readonly slots = SLOTS;
  protected readonly star =
    'M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z';
  protected readonly diamond = 'M10 2l7 8-7 8-7-8z';
  protected readonly diamondSlots = computed(() => Array.from({ length: this.diamonds() }));
  protected readonly label = computed(() =>
    t('{y} stelle gialle, {r} rosse, {d} diamanti', {
      y: this.yellow(),
      r: this.red(),
      d: this.diamonds(),
    }),
  );
}
