import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';
import { TPipe } from '../../core/i18n/t.pipe';

/** One tab of a section: a child route path (relative) and its label. */
export interface SectionTab {
  path: string;
  label: string;
}

/**
 * A menu section with several pages (e.g. "Squadre": the assistant and the meta teams): the
 * tabs from the route's `data.tabs`, then the active page.
 */
@Component({
  selector: 'app-section',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, TPipe],
  template: `
    <nav class="section-tabs" [attr.aria-label]="'Vista' | t">
      @for (tab of tabs(); track tab.path) {
        <a
          [routerLink]="tab.path"
          routerLinkActive="active"
          ariaCurrentWhenActive="page"
          [routerLinkActiveOptions]="{ exact: true }"
        >
          {{ tab.label | t }}
        </a>
      }
    </nav>
    <router-outlet />
  `,
  styles: `
    .section-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 2px 4px;
      margin: -8px 0 24px;
      border-bottom: 1px solid var(--rule);
    }
    a {
      margin-bottom: -1px;
      padding: 8px 10px;
      border-bottom: 2px solid transparent;
      color: var(--ink-2);
      font-weight: 600;
      text-decoration: none;
    }
    a:hover {
      color: var(--ink);
    }
    a.active {
      color: var(--ink);
      border-color: var(--ink);
    }
    @media (max-width: 640px) {
      .section-tabs {
        flex-wrap: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
      }
      a {
        flex-shrink: 0;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Section {
  private readonly route = inject(ActivatedRoute);

  protected readonly tabs = toSignal(
    this.route.data.pipe(map((data) => (data['tabs'] as SectionTab[] | undefined) ?? [])),
    { initialValue: [] },
  );
}
