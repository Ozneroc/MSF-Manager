import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { lang } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';
import { RosterEntry } from '../../core/models';
import { AdvisorStore } from '../../core/state/advisor.store';
import { FarmingStore } from '../../core/state/farming.store';
import { ModeTiersStore } from '../../core/state/mode-tiers.store';
import { RosterStore } from '../../core/state/roster.store';
import { UnlockAdvice, unlockAdvice } from '../../core/state/unlock-advice';
import { CharacterAvatar } from '../../shared/ui/character-avatar';
import { ProgressBar } from '../../shared/ui/progress-bar';
import { SourceLine } from '../../shared/ui/source-line';

/** Locked characters ranked by how much unlocking them pays off now. */
@Component({
  selector: 'app-unlock',
  imports: [TPipe, RouterLink, CharacterAvatar, ProgressBar, SourceLine],
  templateUrl: './unlock.html',
  styleUrl: './unlock.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Unlock {
  private readonly roster = inject(RosterStore);
  private readonly farming = inject(FarmingStore);
  private readonly advisor = inject(AdvisorStore);
  private readonly modeTiers = inject(ModeTiersStore);

  protected readonly status = this.farming.status;

  protected readonly advice = computed<UnlockAdvice>(() => {
    lang();
    return unlockAdvice({
      roster: this.roster.entries(),
      recs: this.advisor.byId(),
      nextStars: this.farming.nextStars(),
      sourceOf: this.advisor.sourceOf,
      offers: this.advisor.offers(),
      tiers: this.modeTiers.tiers(),
    });
  });

  protected readonly lockedCount = computed(
    () => this.roster.entries().filter((e) => !e.unlocked).length,
  );

  private readonly goalIds = computed(
    () => new Set(this.farming.goals().map((g) => g.characterId)),
  );

  constructor() {
    this.advisor.load();
    this.modeTiers.load();
  }

  protected inGoals(entry: RosterEntry): boolean {
    return this.goalIds().has(entry.id);
  }

  protected farm(entry: RosterEntry): void {
    this.farming.farm(this.advisor.farmGoal(entry));
  }
}
