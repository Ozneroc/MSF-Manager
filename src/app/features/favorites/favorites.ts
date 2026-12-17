import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { TPipe } from '../../core/i18n/t.pipe';
import { MsfDataSource } from '../../core/data/msf-data-source';
import { LevelXp } from '../../core/models';
import { FarmingStore } from '../../core/state/farming.store';
import { levelGaps, xpInInventory } from '../../core/state/level-gaps';
import { PlayerStore } from '../../core/state/player.store';
import { RosterStore } from '../../core/state/roster.store';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { CharacterAvatar } from '../../shared/ui/character-avatar';
import { ProgressBar } from '../../shared/ui/progress-bar';

const TARGET_KEY = 'msf.favorites.level';

function storedTarget(): number | undefined {
  try {
    return Number(localStorage.getItem(TARGET_KEY)) || undefined;
  } catch {
    return undefined;
  }
}

/** The favourite characters and what each still needs to reach a level the player types. */
@Component({
  selector: 'app-favorites',
  imports: [TPipe, RouterLink, CompactNumberPipe, CharacterAvatar, ProgressBar],
  templateUrl: './favorites.html',
  styleUrl: './favorites.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Favorites {
  protected readonly roster = inject(RosterStore);
  private readonly player = inject(PlayerStore);
  private readonly farming = inject(FarmingStore);

  /** Optional: without it the page still counts the levels. */
  private readonly levelXp = toSignal(
    inject(MsfDataSource)
      .getLevelXp()
      .pipe(catchError(() => of<LevelXp>({}))),
    { initialValue: {} as LevelXp },
  );

  private readonly typed = signal(storedTarget());
  protected readonly playerLevel = this.player.level;
  /** Highest level in the game's XP table, when known. */
  protected readonly maxLevel = computed(() => {
    const length = this.levelXp().totals?.length ?? 0;
    return length > 1 ? length - 1 : undefined;
  });
  /** The level typed, or the player's own until one is. */
  protected readonly target = computed(() => {
    const value = this.typed() ?? this.playerLevel();
    return value && Math.min(value, this.maxLevel() ?? value);
  });

  protected readonly favorites = computed(() => this.roster.entries().filter((e) => e.favorite));
  protected readonly locked = computed(() => this.favorites().filter((e) => !e.unlocked));
  protected readonly gaps = computed(() =>
    levelGaps(this.favorites(), this.target() ?? 0, this.levelXp().totals),
  );
  protected readonly summary = computed(() => {
    const missing = this.gaps().filter((g) => g.levels > 0);
    const known = missing.every((g) => g.xp !== undefined);
    return {
      reached: this.gaps().length - missing.length,
      levels: missing.reduce((sum, g) => sum + g.levels, 0),
      xp: known ? missing.reduce((sum, g) => sum + (g.xp ?? 0), 0) : undefined,
      owned: xpInInventory(this.levelXp().costs, this.farming.inventory()),
    };
  });

  constructor() {
    this.roster.load();
    this.player.load();
    this.farming.load();
  }

  /** Follows the typing; while the field is empty or invalid the last good level stays. */
  protected setTarget(input: HTMLInputElement): void {
    const value = input.valueAsNumber;
    if (!Number.isInteger(value) || value < 1) return;
    this.typed.set(value);
    try {
      localStorage.setItem(TARGET_KEY, String(value));
    } catch {
      // Storage unavailable — the level lasts for this visit.
    }
  }
}
