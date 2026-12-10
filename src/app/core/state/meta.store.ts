import { Injectable, computed, inject } from '@angular/core';
import { KNOWN_META } from '../data/known-meta';
import { lang } from '../i18n/i18n';
import { TeamTab } from '../models';
import { MetaTeam } from './teams-calc';
import { LIVE_TABS, liveMeta } from './live-meta';
import { RosterStore } from './roster.store';
import { TeamsStore } from './teams.store';

/**
 * The meta every recommendation uses: the researched teams (`known-meta.ts`) weighed by what
 * players save in each mode now, plus popular squads the research lacks.
 */
@Injectable({ providedIn: 'root' })
export class MetaStore {
  private readonly teams = inject(TeamsStore);
  private readonly roster = inject(RosterStore);

  private readonly analysis = computed(() => {
    const out: Partial<Record<TeamTab, MetaTeam[]>> = {};
    for (const tab of LIVE_TABS) {
      const state = this.teams.tab(tab);
      if (state.source === 'api' && state.teams.length) out[tab] = state.teams;
    }
    return out;
  });

  /** Modes with players' data in the mix. */
  readonly liveTabs = computed(() => Object.keys(this.analysis()) as TeamTab[]);

  readonly known = computed(() => {
    lang();
    return liveMeta(KNOWN_META, this.analysis(), this.roster.entries());
  });

  load(): void {
    for (const tab of LIVE_TABS) this.teams.load(tab);
  }
}
