import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ModeTier } from '../../core/data/mode-requirements';
import { MODE_TEAMS } from '../../core/data/mode-teams';
import { lang, t, translated } from '../../core/i18n/i18n';
import { TPipe } from '../../core/i18n/t.pipe';
import { ModeTiersStore } from '../../core/state/mode-tiers.store';
import { MetaStore } from '../../core/state/meta.store';
import { ResolvedModeTeams, adviceFor, resolveAdvice } from '../../core/state/mode-teams';
import { ModeAdvice } from './mode-advice/mode-advice';
import { RosterStore } from '../../core/state/roster.store';
import {
  TierSquad,
  TierStatus,
  checkTier,
  farmSummary,
  gapLabel,
  isoLabel,
} from '../../core/state/tier-check';
import { CharacterAvatar } from '../../shared/ui/character-avatar';
import { Icon } from '../../shared/ui/icon';
import { ProgressBar } from '../../shared/ui/progress-bar';

interface ModeGroup {
  mode: string;
  advice: ResolvedModeTeams[];
  tiers: (TierStatus & { open: boolean })[];
}

/** Game modes tier by tier: who is ready and what to farm for the places still missing. */
@Component({
  selector: 'app-requirements',
  imports: [TPipe, RouterLink, ProgressBar, CharacterAvatar, Icon, ModeAdvice],
  templateUrl: './requirements.html',
  styleUrl: './requirements.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Requirements {
  private readonly roster = inject(RosterStore);
  private readonly modeTiers = inject(ModeTiersStore);
  private readonly meta = inject(MetaStore);

  protected readonly fromApi = this.modeTiers.fromApi;

  protected readonly status = this.roster.status;
  protected readonly gapLabel = gapLabel;

  protected readonly groups = computed<ModeGroup[]>(() => {
    lang();
    const roster = this.roster.entries();
    const groups = new Map<string, ModeGroup>();
    for (const tier of this.modeTiers.tiers()) {
      const group = groups.get(tier.mode) ?? { mode: tier.mode, advice: [], tiers: [] };
      groups.set(tier.mode, group);
      const s = checkTier(tier, roster);
      // The first tier not yet covered opens; the covered ones and the later ones stay closed.
      const open = !group.tiers.some((x) => x.open || x.ready.length < x.tier.count);
      group.tiers.push({ ...s, open: open && s.ready.length < tier.count });
    }
    const known = this.meta.known();
    for (const g of groups.values()) {
      const raid = g.tiers.some((x) => x.tier.source === '/game/v1/raids');
      g.advice = adviceFor(
        MODE_TEAMS,
        g.mode,
        g.tiers.map((x) => x.tier.name),
        raid,
      ).map((a) => resolveAdvice(a, known, roster));
    }
    return [...groups.values()];
  });

  constructor() {
    this.roster.load();
    this.modeTiers.load();
    this.meta.load();
  }

  /** Challenges with no tiers of their own here, e.g. the Horsemen sagas. */
  protected readonly others = computed(() => {
    lang();
    const known = this.meta.known();
    const roster = this.roster.entries();
    return MODE_TEAMS.filter((a) => a.scope.kind === 'other').map((a) =>
      resolveAdvice(a, known, roster),
    );
  });

  protected readyIn(q: TierSquad): number {
    return q.slots.filter((x) => x && !x.gaps.length).length;
  }

  /** Places no character in the roster can fill. */
  protected empty(s: TierStatus): number {
    return s.squads.reduce((n, q) => n + q.slots.filter((x) => !x).length, 0);
  }

  /** Ready characters left out of the squads (more than the places). */
  protected reserves(s: TierStatus) {
    const inSquads = new Set(s.squads.flatMap((q) => q.slots.map((x) => x?.entry.id)));
    return s.ready.filter((e) => !inSquads.has(e.id));
  }

  /** "20 personaggi · G16 · ISO viola L3 · Iron Raiders o A.I. Avengers". */
  protected describe(tier: ModeTier): string {
    const m = tier.min;
    const parts = [t('{n} personaggi', { n: tier.count })];
    if (tier.text) return [...parts, tier.text].join(' · ');
    if (m.level) parts.push(t('liv. {n}', { n: m.level }));
    if (m.gearTier) parts.push(`G${m.gearTier}`);
    if (m.yellow) parts.push(`${m.yellow}★`);
    if (m.red) parts.push(t('{n} rosse', { n: m.red }));
    if (m.diamonds) parts.push(t('{n} diamanti', { n: m.diamonds }));
    if (m.iso) parts.push(`ISO ${isoLabel(m.iso)}`);
    if (tier.anyTraits?.length) parts.push(tier.anyTraits.join(t(' o ')));
    return parts.join(' · ');
  }

  protected readonly summary = farmSummary;

  protected readonly confidenceLabels: Record<ModeTier['confidence'], string> = translated({
    OFF: 'fonte ufficiale',
    '3P': 'fonte della community',
    STIMA: 'stima',
    API: 'dati del gioco',
  });
}
