import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { STALE_DAYS, asOfLabel, dataFreshness } from '../../../core/state/data-freshness';
import { TPipe } from '../../../core/i18n/t.pipe';

/** How current the hand-maintained data (meta, sources, War) is, and what to check in game. */
@Component({
  selector: 'app-data-status',
  imports: [TPipe],
  template: `
    @let f = freshness;
    <section class="status small" [class.stale]="f.stale">
      <h3 class="cap">{{ 'Stato dei dati manuali' | t }}</h3>
      <span class="muted">
        @for (i of f.items; track i.label; let last = $last) {
          {{ i.label | t }}: {{ asOfLabel(i.asOf) }}{{ last ? '' : ' · ' }}
        }
      </span>
      @if (f.stale) {
        <span class="warn">
          {{
            'I più vecchi hanno {n} giorni (oltre {max}) — la meta potrebbe essere cambiata; chiedi un aggiornamento dei dati.'
              | t: { n: f.oldest, max: staleDays }
          }}
        </span>
      }
      @if (f.unsure.length) {
        <span>
          {{
            "Per {n} personaggi è passata la fine stimata dell'evento e non si sa cosa segue ({names}) — nell'app sono segnati «verifica nel gioco»; conferma con il pulsante «Find»."
              | t: { n: f.unsure.length, names: names(f.unsure) }
          }}
          <button type="button" class="quiet" (click)="open.set(!open())">
            {{ open() ? ('Meno' | t) : ('Dettagli' | t) }}
          </button>
        </span>
        @if (open()) {
          <ul class="tiny">
            @for (s of f.unsure; track s.name) {
              <li>
                <strong>{{ s.name }}</strong> — {{ s.next | t }}
              </li>
            }
          </ul>
        }
      }
    </section>
  `,
  styles: `
    .status {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 10px 0 14px;
      overflow-wrap: anywhere;
    }
    h3 {
      margin: 0;
    }
    .stale {
      margin-top: 8px;
      padding: 10px 12px 12px;
      background: var(--tint-yellow);
    }
    .warn {
      color: var(--yellow-ink);
      font-weight: 600;
    }
    .quiet {
      font-size: inherit;
    }
    ul {
      margin: 4px 0 0;
      padding-left: 18px;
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
export class DataStatus {
  protected readonly freshness = dataFreshness();
  protected readonly asOfLabel = asOfLabel;
  protected readonly staleDays = STALE_DAYS;
  protected readonly open = signal(false);

  protected names(sources: { name: string }[]): string {
    return sources.map((s) => s.name).join(', ');
  }
}
