import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  WritableSignal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { t } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';
import { MsfDataSource } from '../../core/data/msf-data-source';
import { LevelXp } from '../../core/models';
import { FarmingStore } from '../../core/state/farming.store';
import { capAt } from '../../core/state/level-caps';
import { bestModule, levelGaps, ownedModuleXp } from '../../core/state/level-gaps';
import { PlayerStore } from '../../core/state/player.store';
import { RosterStore } from '../../core/state/roster.store';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';
import { CharacterAvatar } from '../../shared/ui/character-avatar';
import { ProgressBar } from '../../shared/ui/progress-bar';

const LEVEL_KEY = 'msf.favorites.level';
const GEAR_KEY = 'msf.favorites.gear';

function stored(key: string): number | undefined {
  try {
    return Number(localStorage.getItem(key)) || undefined;
  } catch {
    return undefined;
  }
}

/** The favourite characters and what each still needs to reach a level and gear tier the player types. */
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

  private readonly typedLevel = signal(stored(LEVEL_KEY));
  private readonly typedGear = signal(stored(GEAR_KEY));
  protected readonly playerLevel = this.player.level;
  /** Highest level in the game's XP table, when known. */
  protected readonly maxLevel = computed(() => {
    const length = this.levelXp().totals?.length ?? 0;
    return length > 1 ? length - 1 : undefined;
  });
  /** The level typed, or the player's own until one is. */
  protected readonly level = computed(() => {
    const value = this.typedLevel() ?? this.playerLevel();
    return value && Math.min(value, this.maxLevel() ?? value);
  });

  /** Highest gear tier in the game, when known. */
  protected readonly maxGear = computed(() => this.farming.levelCaps().at(-1)?.gearTier);
  /** The tier typed, or the highest the target level allows until one is. */
  protected readonly gear = computed(() => {
    const value =
      this.typedGear() ??
      (capAt(this.farming.levelCaps(), this.level())?.gearTier ||
        Math.max(0, ...this.favorites().map((e) => e.gearTier)));
    return value && Math.min(value, this.maxGear() || value);
  });
  /** Character level the target tier asks for, when the target level is below it. */
  protected readonly gearLevel = computed(() => {
    const needed = this.farming.levelCaps().find((c) => c.gearTier >= this.gear())?.level;
    return needed && needed > (this.level() ?? 0) ? needed : undefined;
  });

  protected readonly favorites = computed(() => this.roster.entries().filter((e) => e.favorite));
  protected readonly locked = computed(() => this.favorites().filter((e) => !e.unlocked));
  protected readonly gaps = computed(() =>
    levelGaps(this.favorites(), { level: this.level() ?? 0, gear: this.gear() }, this.levelXp()),
  );
  private readonly module = computed(() => bestModule(this.levelXp().costs));
  protected readonly moduleName = computed(() => this.module()?.name ?? t('training mat'));
  protected readonly summary = computed(() => {
    const gaps = this.gaps();
    const inventory = this.farming.inventory();
    const module = this.module();
    const modules = gaps.every((g) => g.modules !== undefined)
      ? gaps.reduce((sum, g) => sum + (g.modules ?? 0), 0)
      : undefined;
    const fee = module?.fee;
    return {
      level: gaps.filter((g) => !g.levels).length,
      gear: gaps.filter((g) => !g.tiers).length,
      pieces: gaps.reduce((sum, g) => sum + g.pieces, 0),
      modules,
      // Smaller modules count for the XP they give.
      owned: module ? Math.floor(ownedModuleXp(this.levelXp().costs, inventory) / module.xp) : 0,
      gold: fee && modules !== undefined ? modules * fee.quantity : undefined,
      goldOwned: fee ? (inventory.get(fee.id) ?? 0) : 0,
    };
  });

  constructor() {
    this.roster.load();
    this.player.load();
    this.farming.load();
  }

  /** Follow the typing; while a field is empty or invalid its last good value stays. */
  protected setLevel(input: HTMLInputElement): void {
    this.save(input, this.typedLevel, LEVEL_KEY);
  }

  protected setGear(input: HTMLInputElement): void {
    this.save(input, this.typedGear, GEAR_KEY);
  }

  private save(
    input: HTMLInputElement,
    into: WritableSignal<number | undefined>,
    key: string,
  ): void {
    const value = input.valueAsNumber;
    if (!Number.isInteger(value) || value < 1) return;
    into.set(value);
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // Storage unavailable — the value lasts for this visit.
    }
  }

  /** Filled slots from tier 1 up, out of those needed, for the gear bar. */
  protected filledSlots(tier: number, slots: readonly boolean[]): number {
    return (tier - 1) * 6 + slots.filter(Boolean).length;
  }
}
