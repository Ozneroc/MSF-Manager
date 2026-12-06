import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { lang, t } from '../../../core/i18n/i18n';
import { TPipe } from '../../../core/i18n/t.pipe';
import { guideFor } from '../../../core/state/team-guides';

/** "2026-11-29" → "29/11/2026" (Italian) or "11/29/2026" (English). */
function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  if (!d || !m || !y) return iso;
  return lang() === 'en' ? `${m}/${Number(d)}/${y}` : `${Number(d)}/${m}/${y}`;
}

/** The team's guide from the knowledge base (how it works, line-up, roles, sources), folded. */
@Component({
  selector: 'app-team-guide',
  imports: [TPipe],
  template: `
    @if (guide(); as g) {
      <details class="guide small">
        <summary>
          {{ 'Guida del team' | t }}
          <span class="muted tiny">({{ 'aggiornata al {d}' | t: { d: date(g.checked) } }})</span>
        </summary>
        <ul>
          @for (h of g.how; track $index) {
            <li>{{ h | t }}</li>
          }
        </ul>
        @if (g.positions?.length || g.lineup) {
          <p>
            <strong>{{ 'Schieramento:' | t }}</strong>
            @if (g.positions?.length) {
              {{ slots() }}.
            }
            {{ g.lineup | t }}
          </p>
        }
        @if (roles(); as r) {
          <p>
            <strong>{{ 'Ruoli:' | t }}</strong> {{ r }}
          </p>
        }
        @if (iso(); as i) {
          <p><strong>ISO-8:</strong> {{ i }}</p>
        }
        @if (g.modes.length) {
          <p>
            <strong>{{ 'Modalità:' | t }}</strong> {{ modes() }}
          </p>
        }
        @if (g.beats?.length) {
          <p>
            <strong>{{ 'Batte:' | t }}</strong> {{ list(g.beats) }}
          </p>
        }
        @if (g.weak?.length) {
          <p>
            <strong>{{ 'Attenzione:' | t }}</strong> {{ list(g.weak) }}
          </p>
        }
        @if (g.unlock?.length) {
          <p>
            <strong>{{ 'Da dove i personaggi:' | t }}</strong> {{ list(g.unlock) }}
          </p>
        }
        <p class="tiny muted">
          {{ 'Fonti:' | t }}
          @for (s of g.sources; track s.url; let last = $last) {
            <a [href]="s.url" target="_blank" rel="noopener">{{ s.label }}</a>
            ({{ date(s.date) }}, {{ s.confidence | t }}){{ last ? '' : ' · ' }}
          }
        </p>
      </details>
    }
  `,
  styles: `
    .guide {
      margin-top: 6px;
      padding: 8px 12px;
      background: var(--paper-2);
      overflow-wrap: anywhere;
    }
    summary {
      cursor: pointer;
      font-weight: 700;
    }
    ul {
      margin: 6px 0;
      padding-left: 18px;
    }
    p {
      margin: 4px 0;
    }
    .small {
      font-size: 0.93rem;
    }
    .tiny {
      font-size: 0.86rem;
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
  protected readonly modes = computed(() =>
    (this.guide()?.modes ?? []).map((m) => t(m)).join(', '),
  );
  protected readonly date = shortDate;

  protected list(items: string[] | undefined): string {
    return (items ?? []).map((i) => t(i)).join('; ');
  }
}

function entries(map: Record<string, string> | undefined): string | undefined {
  const list = Object.entries(map ?? {});
  return list.length ? list.map(([k, v]) => `${k} (${t(v)})`).join(', ') : undefined;
}
