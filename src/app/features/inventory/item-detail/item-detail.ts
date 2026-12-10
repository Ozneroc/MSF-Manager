import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MsfDataSource } from '../../../core/data/msf-data-source';
import { lang, tPlural } from '../../../core/i18n/i18n';
import { TPipe } from '../../../core/i18n/t.pipe';
import { InventoryItem, ItemCharacterInfo, LoadStatus } from '../../../core/models';
import { INVENTORY_LABELS } from '../../../core/state/inventory';
import { itemUsage } from '../../../core/state/item-usage';
import { FarmingStore } from '../../../core/state/farming.store';
import { RosterStore } from '../../../core/state/roster.store';
import { CompactNumberPipe } from '../../../shared/pipes/compact-number.pipe';

/** What an inventory item is for: who still equips it and what the farming goals need. */
@Component({
  selector: 'app-item-detail',
  imports: [TPipe, RouterLink, CompactNumberPipe],
  templateUrl: './item-detail.html',
  styleUrl: './item-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemDetail {
  private readonly data = inject(MsfDataSource);
  private readonly roster = inject(RosterStore);
  private readonly farming = inject(FarmingStore);

  readonly item = input<InventoryItem | undefined>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly labels = INVENTORY_LABELS;
  protected readonly status = signal<LoadStatus>('idle');
  private readonly infos = signal<ItemCharacterInfo[]>([]);

  protected readonly usage = computed(() => itemUsage(this.infos(), this.roster.entries()));

  /** Needed by the saved farming goals (abilities, stars), if any. */
  protected readonly forGoals = computed(() => {
    const id = this.item()?.id;
    return this.farming.totals().find((m) => m.itemId === id);
  });

  protected slots(n: number): string {
    lang();
    return tPlural(n, 'uno slot', '{n} slot');
  }

  constructor() {
    effect(() => {
      const item = this.item();
      const dialog = this.dialog().nativeElement;
      if (!item) {
        if (dialog.open) dialog.close();
        return;
      }
      if (!dialog.open) dialog.showModal();
      this.infos.set([]);
      // Only gear is equipped; other items have no characters to look up.
      if (item.type !== 'GEAR') {
        this.status.set('loaded');
        return;
      }
      this.status.set('loading');
      this.data.getItemCharacters(item.id).subscribe({
        next: (infos) => {
          if (this.item()?.id !== item.id) return;
          this.infos.set(infos);
          this.status.set('loaded');
        },
        error: () => this.status.set('error'),
      });
    });
  }
}
