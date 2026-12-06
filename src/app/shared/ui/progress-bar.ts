import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const CELLS = 10;

/**
 * A printer's step wedge: ten cells inked in order, the last one partly. Every progress on a
 * page shares this one scale.
 */
@Component({
  selector: 'app-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (fill of cells(); track $index) {
      <span class="cell" [class.empty]="fill === 0"
        ><span class="ink" [style.width.%]="fill * 100"></span
      ></span>
    }
  `,
  host: {
    role: 'progressbar',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-valuemax]': 'max()',
    'aria-valuemin': '0',
  },
  styles: `
    :host {
      display: grid;
      grid-template-columns: repeat(10, minmax(0, 1fr));
      gap: 2px;
      height: var(--bar-height, 10px);
      min-width: 80px;
    }
    .cell {
      position: relative;
      background: color-mix(in srgb, var(--bar-color, var(--cyan)) 18%, var(--paper));
    }
    .cell.empty {
      background: none;
      box-shadow: inset 0 0 0 1px var(--rule);
    }
    .ink {
      position: absolute;
      inset: 0 auto 0 0;
      background: var(--bar-color, var(--cyan));
    }
  `,
})
export class ProgressBar {
  readonly value = input(0);
  readonly max = input(100);

  protected readonly cells = computed(() => {
    const share = this.max() > 0 ? Math.min(1, Math.max(0, this.value() / this.max())) : 0;
    const inked = share * CELLS;
    return Array.from({ length: CELLS }, (_, i) => Math.min(1, Math.max(0, inked - i)));
  });
}
