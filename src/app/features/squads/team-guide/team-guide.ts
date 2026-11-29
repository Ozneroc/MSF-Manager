import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { guideFor } from '../../../core/state/team-guides';

/** "2026-11-29" → "29.11.2026". */
function plDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return d && m && y ? `${Number(d)}.${m}.${y}` : iso;
}

/** The team's guide from the knowledge base (how it works, line-up, roles, sources), folded. */
@Component({
  selector: 'app-team-guide',
  template: `
    @if (guide(); as g) {
      <details class="guide small">
        <summary>
          Poradnik drużyny <span class="muted tiny">(stan {{ date(g.checked) }})</span>
        </summary>
        <ul>
          @for (h of g.how; track $index) {
            <li>{{ h }}</li>
          }
        </ul>
        @if (g.positions?.length || g.lineup) {
          <p>
            <strong>Ustawienie:</strong>
            @if (g.positions?.length) {
              {{ slots() }}.
            }
            {{ g.lineup }}
          </p>
        }
        @if (roles(); as r) {
          <p><strong>Role:</strong> {{ r }}</p>
        }
        @if (iso(); as i) {
          <p><strong>ISO-8:</strong> {{ i }}</p>
        }
        @if (g.modes.length) {
          <p><strong>Tryby:</strong> {{ g.modes.join(', ') }}</p>
        }
        @if (g.beats?.length) {
          <p><strong>Bije:</strong> {{ g.beats!.join('; ') }}</p>
        }
        @if (g.weak?.length) {
          <p><strong>Uwaga:</strong> {{ g.weak!.join('; ') }}</p>
        }
        @if (g.unlock?.length) {
          <p><strong>Skąd postacie:</strong> {{ g.unlock!.join('; ') }}</p>
        }
        <p class="tiny muted">
          Źródła:
          @for (s of g.sources; track s.url; let last = $last) {
            <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }}</a>
            ({{ date(s.date) }}, {{ s.confidence }}){{ last ? '' : ' · ' }}
          }
        </p>
      </details>
    }
  `,
  styles: `
    .guide {
      margin-top: 8px;
      padding: 6px 10px;
      border: 1px solid var(--c-border);
      border-radius: var(--radius);
      overflow-wrap: anywhere;
    }
    summary {
      cursor: pointer;
      font-weight: 600;
    }
    ul {
      margin: 6px 0;
      padding-left: 18px;
    }
    p {
      margin: 4px 0;
    }
    .small {
      font-size: 0.82rem;
    }
    .tiny {
      font-size: 0.72rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamGuidePanel {
  /** Team name (known team, trait name or alias). */
  readonly name = input<string | undefined>();

  protected readonly guide = computed(() => guideFor(this.name()));
  protected readonly slots = computed(() =>
    (this.guide()?.positions ?? [])
      .map((p, i) => (p === '*' ? '' : `${i + 1}. ${p.split('|')[0]}`))
      .filter(Boolean)
      .join(' – '),
  );
  protected readonly roles = computed(() => entries(this.guide()?.roles));
  protected readonly iso = computed(() => entries(this.guide()?.iso));
  protected readonly date = plDate;
}

function entries(map: Record<string, string> | undefined): string | undefined {
  const list = Object.entries(map ?? {});
  return list.length ? list.map(([k, v]) => `${k} (${v})`).join(', ') : undefined;
}
