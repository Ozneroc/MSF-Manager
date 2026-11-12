import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { STALE_DAYS, dataFreshness } from '../../../core/state/data-freshness';

/** How current the hand-maintained data (meta, sources, War) is, and what to check in game. */
@Component({
  selector: 'app-data-status',
  template: `
    @let f = freshness;
    <section class="card status small" [class.stale]="f.stale">
      <strong>Stan danych ręcznych</strong>
      <span class="muted">
        @for (i of f.items; track i.label; let last = $last) {
          {{ i.label }}: {{ i.asOf }}{{ last ? '' : ' · ' }}
        }
      </span>
      @if (f.stale) {
        <span class="warn">
          Najstarsze mają {{ f.oldest }} dni (ponad {{ staleDays }}) — meta mogła się zmienić;
          poproś o aktualizację danych.
        </span>
      }
      @if (f.unsure.length) {
        <span>
          {{ f.unsure.length }} postaciom minął szacowany koniec eventu, a nie wiadomo, co dalej ({{
            names(f.unsure)
          }}) — w aplikacji mają „sprawdź w grze”; potwierdź przyciskiem „Find”.
          <button type="button" class="link" (click)="open.set(!open())">
            {{ open() ? 'Mniej' : 'Szczegóły' }}
          </button>
        </span>
        @if (open()) {
          <ul class="tiny">
            @for (s of f.unsure; track s.name) {
              <li>
                <strong>{{ s.name }}</strong> — {{ s.next }}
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
      margin-bottom: 16px;
      padding: 10px 14px;
      overflow-wrap: anywhere;
    }
    .stale {
      border-color: var(--c-warning);
    }
    .warn {
      color: var(--c-warning);
    }
    .link {
      padding: 0;
      border: 0;
      background: none;
      color: var(--c-accent);
      font-size: inherit;
      text-decoration: underline;
    }
    ul {
      margin: 4px 0 0;
      padding-left: 18px;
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
export class DataStatus {
  protected readonly freshness = dataFreshness();
  protected readonly staleDays = STALE_DAYS;
  protected readonly open = signal(false);

  protected names(sources: { name: string }[]): string {
    return sources.map((s) => s.name).join(', ');
  }
}
