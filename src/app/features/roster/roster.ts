import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AdvisorStore } from '../../core/state/advisor.store';
import { FarmingStore } from '../../core/state/farming.store';
import { RosterStore } from '../../core/state/roster.store';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { CharacterCard } from './character-card/character-card';
import { DEFAULT_FILTERS, RosterFilters, RosterSort, filterRoster } from './roster-filter';
import { lang } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';
import { rosterCsv } from './roster-csv';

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

  /** Downloads the characters on screen (filters and order included) as a CSV file. */
  protected exportCsv(): void {
    const csv = rosterCsv(this.visible(), this.nextStars(), lang() === 'it' ? ';' : ',');
    // The byte order mark makes Excel read the file as UTF-8.
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part) => String(part).padStart(2, '0'))
      .join('-');
    const link = document.createElement('a');
    link.href = url;
    link.download = `msf-roster-${day}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url));
  }
}
