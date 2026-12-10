import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { KvStore } from '../cache/kv-store';
import { mockHistory } from '../data/mock/mock-history';
import { PlayerStore } from './player.store';
import { RosterStore } from './roster.store';
import { Snapshot, addSnapshot, takeSnapshot } from './history';
import { localDate } from './sources';

/**
 * Daily roster snapshots kept in this browser (IndexedDB), one list per player: each time the
 * roster loads, today's snapshot replaces the earlier one of the day. The demo shows made-up
 * history instead and saves nothing.
 */
@Injectable({ providedIn: 'root' })
export class HistoryStore {
  private readonly kv = inject(KvStore);
  private readonly auth = inject(AuthService);
  private readonly roster = inject(RosterStore);
  private readonly player = inject(PlayerStore);

  private readonly _list = signal<Snapshot[]>([]);
  readonly list = this._list.asReadonly();
  readonly status = computed(() => this.roster.status());

  constructor() {
    effect(() => {
      if (this.roster.status() !== 'loaded') return;
      const roster = this.roster.entries();
      const today = localDate(new Date());
      if (this.auth.mode() !== 'api') {
        this._list.set(mockHistory(roster, today));
        return;
      }
      const name = this.player.card()?.name;
      if (!name || !roster.length) return;
      const key = `history:v1:${name}`;
      const snap = takeSnapshot(roster, today);
      void this.kv.get<Snapshot[]>(key).then((saved) => {
        const list = addSnapshot(saved ?? [], snap);
        this._list.set(list);
        void this.kv.set(key, list);
      });
    });
  }

  load(): void {
    this.roster.load();
    this.player.load();
  }
}
