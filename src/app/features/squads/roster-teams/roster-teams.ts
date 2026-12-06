import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { KNOWN_META } from '../../../core/data/known-meta';
import { RosterEntry, TeamTab } from '../../../core/models';
import { KitsStore } from '../../../core/state/kits.store';
import { RosterStore } from '../../../core/state/roster.store';
import { BenchMember, RosterTeam, rosterTeams } from '../../../core/state/roster-teams';
import { SQUAD_TABS, SquadsStore } from '../../../core/state/squads.store';
import { SquadCard } from '../squad-card/squad-card';
import { MODE_LABELS } from '../squad-labels';
import { t, tPlural } from '../../../core/i18n/i18n';
import { Icon } from '../../../shared/ui/icon';
import { TPipe } from '../../../core/i18n/t.pipe';

const EXCLUSIVE_KEY = 'msf.rosterTeams.exclusive';
const SKIP_FROM_KEY = 'msf.rosterTeams.skipFrom';

/** Whose saved squads to leave out: none, one mode's, or every mode's. */
type SkipFrom = 'none' | 'all' | TeamTab;
const PAGE = 12;
/** Names listed before "+N". */
const NAMES_SHOWN = 4;

/**
 * Every team (trait) the player can build from the roster, mode by mode aside: the best five
 * by power, kit synergy and essential mechanics, the bench and why, fillers when the team is
 * short, and the line-up. "Senza ripetere" builds them all at once, one character per team.
 * The same character may play in squads of several modes, so saved squads are only marked by
 * default; the player can leave out one mode's squads (or every mode's).
 */
@Component({
  selector: 'app-roster-teams',
  imports: [Icon, TPipe, SquadCard],
  templateUrl: './roster-teams.html',
  styleUrl: './roster-teams.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RosterTeams {
  private readonly roster = inject(RosterStore);
  private readonly kits = inject(KitsStore);
  private readonly squads = inject(SquadsStore);

  protected readonly status = this.roster.status;
  protected readonly kitsStatus = this.kits.status;
  protected readonly savedStatus = this.squads.savedStatus;
  protected readonly exclusive = signal(readFlag(EXCLUSIVE_KEY, false));
  protected readonly skipFrom = signal<SkipFrom>(readSkipFrom());
  protected readonly skipOptions = computed<{ id: SkipFrom; label: string }[]>(() => [
    { id: 'none', label: t('non escludere (solo segnala)') },
    ...SQUAD_TABS.map((tab) => ({
      id: tab,
      label: t('dalle squadre: {mode}', { mode: MODE_LABELS[tab] }),
    })),
    { id: 'all', label: t('dalle squadre di tutte le modalità') },
  ]);
  /** Characters left out of the proposals (in the chosen mode's saved squads). */
  protected readonly taken = computed<ReadonlySet<string> | undefined>(() => {
    const from = this.skipFrom();
    if (from === 'none') return undefined;
    return from === 'all' ? this.squads.inSquads() : this.squads.squadMembers().get(from);
  });
  protected readonly takenCount = computed(() => {
    const taken = this.taken();
    return taken ? this.roster.entries().filter((e) => e.unlocked && taken.has(e.id)).length : 0;
  });
  protected readonly query = signal('');
  protected readonly limit = signal(PAGE);

  protected readonly result = computed(() => {
    const kits = this.kits.byId();
    return rosterTeams({
      roster: this.roster.entries(),
      synergy: this.squads.synergy(),
      kitOf: kits.size ? (id) => kits.get(id) : undefined,
      known: KNOWN_META,
      exclusive: this.exclusive(),
      taken: this.taken(),
    });
  });
  /** Teams matching the search (team or member name). */
  protected readonly matching = computed(() => {
    const q = this.query().trim().toLowerCase();
    const teams = this.result().teams;
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.owned.some((m) => m.name.toLowerCase().includes(q)) ||
        t.fillers.some((m) => m.name.toLowerCase().includes(q)),
    );
  });
  protected readonly shown = computed(() => this.matching().slice(0, this.limit()));
  protected readonly hidden = computed(() => this.matching().length - this.shown().length);

  constructor() {
    this.roster.load();
    this.kits.load();
    this.squads.loadSaved();
  }

  protected search(value: string): void {
    this.query.set(value);
    this.limit.set(PAGE);
  }

  protected toggleExclusive(): void {
    this.exclusive.set(!this.exclusive());
    writeFlag(EXCLUSIVE_KEY, this.exclusive());
  }

  protected setSkipFrom(value: string): void {
    this.skipFrom.set(value as SkipFrom);
    try {
      localStorage.setItem(SKIP_FROM_KEY, value);
    } catch {
      // Remembering the choice is optional.
    }
  }

  /** "Toxin (Arena, Raid)" for members of the five already in the player's squads. */
  protected inSquadsText(team: RosterTeam): string {
    const byTab = this.squads.squadMembers();
    return team.option.members
      .map((m) => ({
        name: m.name,
        tabs: SQUAD_TABS.filter((t) => byTab.get(t)?.has(m.id)).map((t) => MODE_LABELS[t]),
      }))
      .filter((m) => m.tabs.length)
      .map((m) => `${m.name} (${m.tabs.join(', ')})`)
      .join(', ');
  }

  /** After saving or deleting squads in game. */
  protected reloadSaved(): void {
    this.squads.reloadSaved();
  }

  /** "1 personaggio", "12 personaggi". */
  protected characters(n: number): string {
    return tPlural(n, '{n} personaggio', '{n} personaggi');
  }

  /** "1 team", "12 team". */
  protected teamsCount(n: number): string {
    return tPlural(n, '{n} team', '{n} team');
  }

  protected more(): void {
    this.limit.update((n) => n + PAGE);
  }

  protected names(entries: RosterEntry[]): string {
    const names = entries.slice(0, NAMES_SHOWN).map((e) => e.name);
    const rest = entries.length - names.length;
    return names.join(', ') + (rest > 0 ? ` +${rest}` : '');
  }

  protected knownText(team: RosterTeam): string {
    return team.known
      .map((k) => `${k.name} (${k.tier}: ${k.modes.map((m) => MODE_LABELS[m]).join(', ')})`)
      .join('; ');
  }

  /** "al posto di Hydra Sniper, −3%" — what it would replace and what the swap costs. */
  protected swapText(b: BenchMember): string {
    const pct = Math.round(b.loss * 100);
    const cost = pct > 0 ? `−${pct}%` : t('quasi senza perdita');
    return b.replaces ? t('al posto di {name}, {cost}', { name: b.replaces.name, cost }) : cost;
  }
}

function readSkipFrom(): SkipFrom {
  try {
    const raw = localStorage.getItem(SKIP_FROM_KEY);
    return raw === 'all' || (SQUAD_TABS as string[]).includes(raw ?? '')
      ? (raw as SkipFrom)
      : 'none';
  } catch {
    return 'none';
  }
}

function readFlag(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw) === true;
  } catch {
    return fallback;
  }
}

function writeFlag(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Remembering the choice is optional.
  }
}
