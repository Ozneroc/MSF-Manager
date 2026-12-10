import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  RECOMMENDATION_LABELS,
  Recommendation,
  actionSummary,
  teamsSummary,
} from '../../../core/state/advisor';
import { KitsStore } from '../../../core/state/kits.store';
import { communityBuild } from '../../../core/state/insights';
import { ISO_CLASS_LABELS } from '../../../core/state/roster.mapper';
import { ABILITY_LABELS } from '../../../core/state/game-rules';
import { t } from '../../../core/i18n/i18n';
import { AdvisorStore } from '../../../core/state/advisor.store';
import { offerSummary } from '../../../core/state/event-rewards';
import { goalCovers, recommendedGoal } from '../../../core/state/goals';
import { FarmingStore } from '../../../core/state/farming.store';
import { CharacterAvatar } from '../../../shared/ui/character-avatar';
import { ProgressBar } from '../../../shared/ui/progress-bar';
import { SourceLine } from '../../../shared/ui/source-line';
import { StarRating } from '../../../shared/ui/star-rating';
import { TPipe } from '../../../core/i18n/t.pipe';

const PREVIEW = 8;

/** Roster-wide ranking: what pays off most to farm right now. */
@Component({
  selector: 'app-farming-ranking',
  imports: [TPipe, RouterLink, CharacterAvatar, ProgressBar, SourceLine, StarRating],
  templateUrl: './farming-ranking.html',
  styleUrl: './farming-ranking.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FarmingRanking {
  protected readonly store = inject(FarmingStore);
  private readonly advisor = inject(AdvisorStore);
  private readonly kits = inject(KitsStore);

  constructor() {
    this.kits.load();
  }

  /**
   * "Build più usata: ISO Fortifier 68% (la tua: Striker) · T4 Speciale 82%": how most
   * players build it (API adoption), for upgrade actions.
   */
  protected build(rec: Recommendation): string | undefined {
    if (rec.kind !== 'upgrade') return undefined;
    const b = communityBuild(rec.entry, this.kits.byId().get(rec.entry.id));
    if (!b) return undefined;
    const pct = (s: number) => `${Math.round(s * 100)}%`;
    const parts: string[] = [];
    if (b.iso) {
      const iso = `ISO ${ISO_CLASS_LABELS[b.iso.cls]} ${pct(b.iso.share)}`;
      const mine = rec.entry.iso.active;
      parts.push(
        b.iso.mine || !mine
          ? iso
          : t('{iso} (la tua: {mine})', { iso, mine: ISO_CLASS_LABELS[mine] }),
      );
    }
    if (b.t4.length) {
      parts.push(`T4 ${b.t4.map((x) => `${ABILITY_LABELS[x.key]} ${pct(x.share)}`).join(', ')}`);
    }
    return t('Build più usata: {build}', { build: parts.join(' · ') });
  }

  protected readonly kindLabels = RECOMMENDATION_LABELS;
  protected readonly action = actionSummary;
  protected readonly teamsOf = teamsSummary;
  protected readonly offerText = offerSummary;

  protected readonly ranking = this.advisor.recommendations;
  protected readonly showAll = signal(false);
  protected readonly visibleRanking = computed(() =>
    this.showAll() ? this.ranking() : this.ranking().slice(0, PREVIEW),
  );
  protected readonly rankingPreview = PREVIEW;

  private readonly goalsById = computed(
    () => new Map(this.store.goals().map((g) => [g.characterId, g] as const)),
  );

  /** The saved goal already includes this action's step. */
  protected inGoals(rec: Recommendation): boolean {
    return goalCovers(this.goalsById().get(rec.entry.id), rec);
  }

  /** Adds exactly this action's step (gear, level, abilities, stars or unlock) to the goal. */
  protected farmRecommended(rec: Recommendation): void {
    this.store.farm(recommendedGoal(rec));
  }
}
