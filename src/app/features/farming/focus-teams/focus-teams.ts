import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SOURCE_STATUS_LABELS } from '../../../core/data/character-sources';
import { RosterEntry } from '../../../core/models';
import { Recommendation, actionSummary } from '../../../core/state/advisor';
import { AdvisorStore } from '../../../core/state/advisor.store';
import { goalCovers, recommendedGoal } from '../../../core/state/goals';
import { offerSummary } from '../../../core/state/event-rewards';
import { FarmingStore } from '../../../core/state/farming.store';
import { MODE_LABELS } from '../../../core/state/game-rules';
import {
  DIFFICULTY_LABELS,
  Difficulty,
  gearDifficulty,
  reachOf,
} from '../../../core/state/progression';
import { PlanMember, TeamPlan } from '../../../core/state/team-plans';
import { CharacterAvatar } from '../../../shared/ui/character-avatar';
import { ColorBar, ColorPatch } from '../../../shared/ui/color-bar';
import { t } from '../../../core/i18n/i18n';
import { TPipe } from '../../../core/i18n/t.pipe';

interface TierChip {
  tier: number;
  difficulty: Difficulty;
  label: string;
  have: number;
}

/** The player's gear frontier and the few teams to concentrate scarce resources on. */
@Component({
  selector: 'app-focus-teams',
  imports: [TPipe, RouterLink, CharacterAvatar, ColorBar],
  templateUrl: './focus-teams.html',
  styleUrl: './focus-teams.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FocusTeams {
  private readonly advisor = inject(AdvisorStore);
  private readonly farming = inject(FarmingStore);

  protected readonly plans = this.advisor.focusPlans;
  protected readonly profile = this.advisor.progression;
  protected readonly playerLevel = this.advisor.playerLevel;
  protected readonly levelCap = this.advisor.levelCap;

  /** Modes whose players' data weighs the teams, e.g. "Raid, Guerra, Arena". */
  protected readonly liveModes = computed(() =>
    this.advisor
      .liveTabs()
      .map((tab) => MODE_LABELS[tab])
      .join(', '),
  );

  /** "squadra n. 1 in Raid · n. 3 in Arena", from the players' saved squads. */
  protected popularity(plan: TeamPlan): string {
    return (plan.team.popular ?? [])
      .slice(0, 2)
      .map((p) => t('n. {n} in {mode}', { n: p.rank + 1, mode: MODE_LABELS[p.tab] }))
      .join(' · ');
  }

  /**
   * Gear tiers around the frontier with how hard they are for this player — none past what
   * the player's level allows.
   */
  protected readonly tiers = computed<TierChip[]>(() => {
    const p = this.profile();
    if (!p.sample) return [];
    const last = Math.min(p.frontier + 2, this.levelCap()?.gearTier ?? Infinity);
    const chips: TierChip[] = [];
    for (let tier = Math.max(1, p.frontier - 1); tier <= last; tier++) {
      const difficulty = gearDifficulty(p, tier);
      chips.push({
        tier,
        difficulty,
        label: DIFFICULTY_LABELS[difficulty],
        have: Math.round(reachOf(p, tier) * p.sample),
      });
    }
    return chips;
  });

  private readonly goalsById = computed(
    () => new Map(this.farming.goals().map((g) => [g.characterId, g])),
  );

  protected patches(plan: TeamPlan): ColorPatch[] {
    return plan.members.map((m) => ({
      share: m.share,
      done: m.done,
      missing: !m.member.entry?.unlocked,
      label: `${m.member.name}: ${(m.share * 100).toFixed(0)}%`,
    }));
  }

  protected modes(plan: TeamPlan): string {
    return plan.team.modes.map((m) => MODE_LABELS[m]).join(' · ');
  }

  /** The member's best ranked action, or why there is none. */
  protected next(member: PlanMember): string {
    if (member.member.unknown) return t('assente nei dati di gioco');
    if (member.done) return t('pronto per il tuo livello ✓');
    const rec = member.member.entry && this.advisor.byId().get(member.member.entry.id);
    const entry = member.member.entry;
    const source = entry && this.advisor.sourceOf(entry);
    if (!rec) {
      return entry && !entry.unlocked && source
        ? t(SOURCE_STATUS_LABELS[source.status]) + (source.next ? ` — ${t(source.next)}` : '')
        : t('nessuna mossa conveniente');
    }
    const offer = rec.offer ? ` · ${offerSummary(rec.offer)}` : '';
    const where =
      rec.kind !== 'upgrade' && rec.source
        ? ` · ${t(SOURCE_STATUS_LABELS[rec.source.status])}`
        : '';
    return `#${rec.rank}: ${actionSummary(rec)}${offer}${where}`;
  }

  private todo(plan: TeamPlan): RosterEntry[] {
    return plan.members.flatMap((m) =>
      !m.done && m.member.entry && this.advisor.byId().has(m.member.entry.id)
        ? [m.member.entry]
        : [],
    );
  }

  protected allInGoals(plan: TeamPlan): boolean {
    return this.todo(plan).every((e) => goalCovers(this.goalsById().get(e.id), this.recOf(e)));
  }

  /** Adds each member's best action to its goal. */
  protected farmTeam(plan: TeamPlan): void {
    for (const entry of this.todo(plan)) this.farming.farm(recommendedGoal(this.recOf(entry)));
  }

  private recOf(entry: RosterEntry): Recommendation {
    return this.advisor.byId().get(entry.id)!;
  }
}
