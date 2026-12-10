import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MetaStore } from '../../../core/state/meta.store';
import { ModeTiersStore } from '../../../core/state/mode-tiers.store';
import { lang } from '../../../core/i18n/i18n';
import { TPipe } from '../../../core/i18n/t.pipe';
import { RosterEntry } from '../../../core/models';
import { CharacterSquad, characterSquads } from '../../../core/state/character-squads';
import { MODE_LABELS } from '../../../core/state/game-rules';
import { RosterStore } from '../../../core/state/roster.store';
import { SquadsStore } from '../../../core/state/squads.store';
import { CharacterAvatar } from '../../../shared/ui/character-avatar';

/** Where a character fits: meta teams, its team traits, saved squads, mode squads. */
@Component({
  selector: 'app-character-squads',
  imports: [TPipe, RouterLink, CharacterAvatar],
  templateUrl: './character-squads.html',
  styleUrl: './character-squads.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterSquads {
  private readonly roster = inject(RosterStore);
  private readonly squads = inject(SquadsStore);
  private readonly modeTiers = inject(ModeTiersStore);
  private readonly meta = inject(MetaStore);

  readonly entry = input.required<RosterEntry>();

  protected readonly modeLabels = MODE_LABELS;

  protected readonly list = computed<CharacterSquad[]>(() => {
    lang();
    return characterSquads({
      entry: this.entry(),
      roster: this.roster.entries(),
      known: this.meta.known(),
      saved: this.squads.saved(),
      tiers: this.modeTiers.tiers(),
    });
  });

  protected readonly groups = computed(() => {
    const all = this.list();
    return [
      { kind: 'meta', label: 'Team della meta', items: all.filter((s) => s.kind === 'meta') },
      {
        kind: 'saved',
        label: 'Nelle tue squadre del gioco',
        items: all.filter((s) => s.kind === 'saved'),
      },
      {
        kind: 'trait',
        label: 'Team dei suoi tratti',
        items: all.filter((s) => s.kind === 'trait'),
      },
      {
        kind: 'mode',
        label: 'Squadre delle modalità',
        items: all.filter((s) => s.kind === 'mode'),
      },
    ].filter((g) => g.items.length);
  });

  constructor() {
    this.squads.loadSaved();
    this.modeTiers.load();
    this.meta.load();
  }
}
