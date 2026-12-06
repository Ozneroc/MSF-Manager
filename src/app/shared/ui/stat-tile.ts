import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One figure of a ruled figures strip (`.figures`): caps label, value, note. */
@Component({
  selector: 'app-stat-tile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="label">{{ label() }}</span>
    <span class="value">{{ value() }}</span>
    @if (hint()) {
      <span class="hint">{{ hint() }}</span>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      padding: 10px 14px 12px;
    }
    .label {
      font-size: 0.79rem;
      font-stretch: 75%;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--ink-2);
    }
    .value {
      font-size: 1.85rem;
      font-stretch: 90%;
      font-weight: 700;
      letter-spacing: -0.01em;
      line-height: 1.15;
    }
    .hint {
      font-size: 0.86rem;
      color: var(--ink-2);
    }
  `,
})
export class StatTile {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input<string>();
}
