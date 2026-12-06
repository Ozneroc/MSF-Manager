import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AdvisorStore } from '../../core/state/advisor.store';
import { FarmingStore } from '../../core/state/farming.store';
import { RosterStore } from '../../core/state/roster.store';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { CharacterCard } from './character-card/character-card';
import { DEFAULT_FILTERS, RosterFilters, RosterSort, filterRoster } from './roster-filter';
import { TPipe } from '../../core/i18n/t.pipe';

@Component({
  selector: 'app-roster',
  imports: [TPipe, CharacterCard, CompactNumberPipe],
  templateUrl: './roster.html',
  styleUrl: './roster.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Roster {
  protected readonly store = inject(RosterStore);
  private readonly advisor = inject(AdvisorStore);
  private readonly farming = inject(FarmingStore);

  protected readonly filters = signal<RosterFilters>({ ...DEFAULT_FILTERS });
  /** Shards owned / needed for each character's next star or unlock. */
  protected readonly nextStars = this.farming.nextStars;
  protected readonly visible = computed(() =>
    filterRoster(this.store.entries(), this.filters(), this.nextStars()),
  );
  protected readonly visiblePower = computed(() =>
    this.visible().reduce((sum, e) => sum + e.power, 0),
  );
  protected readonly isFiltered = computed(
    () => JSON.stringify(this.filters()) !== JSON.stringify(DEFAULT_FILTERS),
  );

  protected readonly sortOptions: { value: RosterSort; label: string }[] = [
    { value: 'power', label: 'Potenza' },
    { value: 'shards', label: 'Shard per la prossima stella' },
    { value: 'stars', label: 'Stelle' },
    { value: 'gear', label: 'Gear tier' },
    { value: 'level', label: 'Livello' },
    { value: 'name', label: 'Nome' },
  ];
  protected readonly starOptions = [0, 3, 4, 5, 6, 7];
  protected readonly gearOptions = [0, 10, 13, 15, 17, 19, 20];

  constructor() {
    this.store.load();
    // Shard sources (the "where to farm" column) read events, drops and the inventory.
    this.advisor.load();
  }

  protected patch<K extends keyof RosterFilters>(key: K, value: RosterFilters[K]): void {
    this.filters.update((f) => ({ ...f, [key]: value }));
  }

  protected reset(): void {
    this.filters.set({ ...DEFAULT_FILTERS });
  }
}
