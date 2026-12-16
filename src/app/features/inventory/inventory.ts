import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { lang } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';
import { InventoryItem, InventoryType, RosterEntry } from '../../core/models';
import { FarmingStore } from '../../core/state/farming.store';
import {
  INVENTORY_LABELS,
  INVENTORY_ORDER,
  InventorySort,
  inventoryGroups,
} from '../../core/state/inventory';
import { InventoryStore } from '../../core/state/inventory.store';
import { RosterStore } from '../../core/state/roster.store';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { StatTile } from '../../shared/ui/stat-tile';
import { ItemDetail } from './item-detail/item-detail';

/** Figures at the top: the largest currencies. */
const TOP_CURRENCIES = 6;

/** Everything the player owns: currencies, materials, gear, ISO-8, shards, orbs, costumes. */
@Component({
  selector: 'app-inventory',
  imports: [TPipe, RouterLink, StatTile, CompactNumberPipe, ItemDetail],
  templateUrl: './inventory.html',
  styleUrl: './inventory.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Inventory {
  private readonly store = inject(InventoryStore);
  private readonly roster = inject(RosterStore);
  private readonly farming = inject(FarmingStore);

  protected readonly status = this.store.status;
  protected readonly query = signal('');
  protected readonly sort = signal<InventorySort>('quantity');
  protected readonly filter = signal<InventoryType | 'all'>('all');
  protected readonly labels = INVENTORY_LABELS;
  /** The item whose details are open. */
  protected readonly selected = signal<InventoryItem | undefined>(undefined);

  protected readonly currencies = computed(() =>
    this.store
      .items()
      .filter((x) => x.type === 'OTHER' && x.quantity > 0)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, TOP_CURRENCIES),
  );

  /** Counts per type, for the filter buttons (search applied). */
  protected readonly allGroups = computed(() => {
    lang();
    return inventoryGroups(this.store.items(), this.query(), this.sort());
  });

  protected readonly groups = computed(() => {
    const f = this.filter();
    return f === 'all' ? this.allGroups() : this.allGroups().filter((g) => g.type === f);
  });

  protected readonly total = computed(() =>
    this.allGroups().reduce((n, g) => n + g.items.length, 0),
  );

  protected readonly types = computed(() =>
    INVENTORY_ORDER.filter((type) => this.store.items().some((x) => x.type === type)),
  );

  protected countOf(type: InventoryType): number {
    return this.allGroups().find((g) => g.type === type)?.items.length ?? 0;
  }

  private readonly byShard = computed(() => {
    const map = new Map<string, RosterEntry>();
    for (const e of this.roster.entries()) {
      if (e.shardItemId) map.set(e.shardItemId, e);
    }
    return map;
  });

  /** The character a shard item belongs to. */
  protected characterOf(item: InventoryItem): RosterEntry | undefined {
    if (item.type !== 'SHARD') return undefined;
    return (
      this.byShard().get(item.id) ?? this.roster.entries().find((e) => e.id === item.characterId)
    );
  }

  /** "12/50 per 4★": shards needed for the character's next star. */
  protected nextOf(entry: RosterEntry) {
    return this.farming.nextStars().get(entry.id);
  }

  private readonly router = inject(Router);
  /** "?item=ID" (from the global search) opens that item's details. */
  private readonly itemParam = toSignal(inject(ActivatedRoute).queryParamMap);

  constructor() {
    this.store.load();
    this.farming.load();
    effect(() => {
      const id = this.itemParam()?.get('item');
      const item = id && this.store.items().find((x) => x.id === id);
      if (item) this.selected.set(item);
    });
  }

  protected closeDetail(): void {
    this.selected.set(undefined);
    if (this.itemParam()?.has('item')) {
      void this.router.navigate([], { queryParams: { item: null }, replaceUrl: true });
    }
  }

  protected pick(type: InventoryType | 'all'): void {
    this.filter.set(this.filter() === type ? 'all' : type);
  }
}
