import { Injectable, inject, signal } from '@angular/core';
import { MsfDataSource } from '../data/msf-data-source';
import { InventoryItem, LoadStatus } from '../models';

/** The whole inventory with names, icons and types, for the Inventory page. */
@Injectable({ providedIn: 'root' })
export class InventoryStore {
  private readonly data = inject(MsfDataSource);
  private readonly _items = signal<InventoryItem[]>([]);
  private readonly _status = signal<LoadStatus>('idle');

  readonly items = this._items.asReadonly();
  readonly status = this._status.asReadonly();

  /** Reloads only if something was loaded before. */
  refresh(): void {
    if (this._status() !== 'idle') this.load(true);
  }

  load(force = false): void {
    const status = this._status();
    if (!force && (status === 'loading' || status === 'loaded')) return;
    this._status.set('loading');
    this.data.getInventoryDetails().subscribe({
      next: (items) => {
        this._items.set(items);
        this._status.set('loaded');
      },
      error: () => this._status.set('error'),
    });
  }
}
