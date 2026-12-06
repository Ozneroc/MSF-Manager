import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Gear tier: the number in key ink with a swatch of its tier band. */
@Component({
  selector: 'app-gear-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="band"></span>G{{ tier() }}`,
  host: { '[style.--gear-color]': 'color()', '[attr.title]': '"Gear tier " + tier()' },
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 0 5px 0 3px;
      border: 1px solid var(--rule);
      border-radius: 2px;
      font-size: 0.86rem;
      font-stretch: 80%;
      font-weight: 800;
      line-height: 1.45;
      white-space: nowrap;
    }
    .band {
      width: 8px;
      height: 8px;
      background: var(--gear-color);
    }
  `,
})
export class GearBadge {
  readonly tier = input.required<number>();

  protected readonly color = computed(() => {
    const tier = this.tier();
    if (tier >= 20) return 'var(--magenta)';
    if (tier >= 17) return '#129c8f';
    if (tier >= 13) return 'var(--origin-skill)';
    if (tier >= 9) return 'var(--violet)';
    if (tier >= 5) return 'var(--cyan)';
    return 'var(--green)';
  });
}
