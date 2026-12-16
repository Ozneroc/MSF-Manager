import {
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  ViewContainerRef,
  inject,
} from '@angular/core';
import { TPipe } from '../../core/i18n/t.pipe';
import { Icon } from '../../shared/ui/icon';
import type { Search } from './search';

/**
 * The masthead's search button and its shortcuts (Ctrl/⌘+K, "/"). The search itself, with the
 * meta and inventory code it needs, is a separate chunk loaded the first time it opens.
 */
@Component({
  selector: 'app-search-button',
  imports: [TPipe, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKey($event)' },
  template: `
    <button
      type="button"
      [title]="'Cerca (Ctrl+K o /)' | t"
      [attr.aria-label]="'Cerca' | t"
      aria-haspopup="dialog"
      (click)="open()"
    >
      <app-icon name="search" />
      <span class="label">{{ 'Cerca' | t }}</span>
      <kbd class="label">{{ mac ? '⌘' : 'Ctrl' }} K</kbd>
    </button>
  `,
  styles: `
    button {
      gap: 8px;
      color: var(--ink-2);
    }
    kbd {
      padding: 0 4px;
      border: 1px solid var(--rule);
      border-radius: 2px;
      font: inherit;
      font-size: 0.8rem;
    }
    @media (max-width: 1360px) {
      .label {
        display: none;
      }
      button {
        width: 32px;
        padding: 0;
      }
    }
  `,
})
export class SearchButton {
  private readonly host = inject(ViewContainerRef);
  private search?: Promise<ComponentRef<Search>>;
  protected readonly mac = /Mac|iP/.test(globalThis.navigator?.platform ?? '');

  constructor() {
    // Fetched when the browser is idle, so the first Ctrl+K opens at once.
    const idle = globalThis.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 2000));
    idle(() => void this.load());
  }

  private load(): Promise<ComponentRef<Search>> {
    this.search ??= import('./search').then(({ Search }) => {
      const ref = this.host.createComponent(Search);
      ref.changeDetectorRef.detectChanges();
      return ref;
    });
    return this.search;
  }

  protected open(): void {
    void this.load().then((ref) => ref.instance.open());
  }

  protected onKey(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.open();
      return;
    }
    const target = event.target as HTMLElement | null;
    const typing =
      target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName ?? '');
    if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      this.open();
    }
  }
}
