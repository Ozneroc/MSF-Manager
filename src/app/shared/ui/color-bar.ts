import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One patch of a team's colour bar. */
export interface ColorPatch {
  /** Development share 0–1 (ink density). */
  share: number;
  /** Nothing left to do on it for now: printed solid. */
  done?: boolean;
  /** Not owned or unknown: left unprinted. */
  missing?: boolean;
  /** Accessible name of the patch (the member). */
  label: string;
}

/**
 * The team colour bar: one patch per member, ink density = how developed it is, solid when
 * done, an unprinted outline when the member is missing.
 */
@Component({
  selector: 'app-color-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'list' },
  template: `
    @for (p of patches(); track $index) {
      <span
        role="listitem"
        class="patch"
        [class.done]="p.done"
        [class.missing]="p.missing"
        [style.--density]="p.missing ? 0 : p.done ? 100 : 18 + p.share * 64"
        [attr.aria-label]="p.label"
      ></span>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-auto-columns: minmax(0, 1fr);
      grid-auto-flow: column;
      gap: 3px;
      height: var(--patch-height, 24px);
    }
    .patch {
      background: color-mix(in srgb, var(--cyan) calc(var(--density) * 1%), var(--paper));
      transform-origin: left;
      animation: ink-in 160ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    .patch.missing {
      background: none;
      box-shadow: inset 0 0 0 1px var(--ink-3);
      animation: none;
    }
    /* Ink lands once on first render; the resting state is always the final colour. */
    @keyframes ink-in {
      from {
        opacity: 0.35;
        transform: scaleX(0.4);
      }
    }
  `,
})
export class ColorBar {
  readonly patches = input.required<ColorPatch[]>();
}
